---
title: "Pixels to Coordinates: Turning Drone Detections into Rescue Locations"
author: Aadi Singh
date: 2026-12-01 12:00:00 +0000
tags: [hadr, drones, computer-vision, geolocation, search-and-rescue]
excerpt: "A detector that finds a person in a drone image is only half the job. A rescue team needs a position on a map. How to turn a box in an image into coordinates on the ground, how wrong those coordinates can be, and what to do about it."
kicker: "Search & rescue"
thumbnail: /assets/img/thumbs/pixels-to-coordinates.svg
image: /assets/img/og/pixels-to-coordinates.jpg
series: thermal-hadr
series_part: 2
---

*Technical note. A follow-up to [Finding People in the Heat]({{ '/2026/12/finding-people-in-the-heat/' | relative_url }}): how to convert a detection in a drone image into a ground position, and how large the error is likely to be. The numbers come from a simulation whose code is included.*

<p class="abstract"><strong>Summary.</strong> A box around a person in a thermal image tells a rescue team nothing until it becomes a position on the ground. This note shows how to make that conversion with basic geometry, using the drone's position, height, heading and camera tilt, and then estimates how wrong the result can be. With typical consumer-grade sensors, a simulation puts the 90% error radius at about 4–5 metres when the camera points straight down from 60–130 metres, 5–7 metres at a 60° tilt, and 10–19 metres at a shallow 30° tilt. Camera tilt, compass heading and satellite positioning contribute about equally; uneven ground can double the error at shallow angles. The practical advice is simple: point the camera as close to straight down as the search allows, calibrate the compass and gimbal, and send rescuers to a search circle rather than a pin.</p>

## 1. The problem

The [previous article]({{ '/2026/12/finding-people-in-the-heat/' | relative_url }}) showed that a small detector, fine-tuned on thermal drone footage, can find about nine in ten people on a benchmark test set. But its output is a box drawn around a few pixels. A rescue team on the ground cannot walk to a pixel. It needs a latitude and longitude, or at least "80 metres north-east of the drone", and it needs to know how far to trust that position.

This note works through that conversion in four steps: the geometry of a camera looking at the ground, a simple model to compute positions, a simulation of how sensor errors spread into position errors, and a worked example on a real thermal frame.

**One caution at the outset.** HIT-UAV, the dataset used in the previous article, records only each frame's altitude and camera angle. It has no flight logs, GPS positions or camera calibration. Everything below is therefore a simulation built on stated assumptions, not a measurement. Its value is in showing which factors matter and roughly how much.

## 2. The geometry

A drone camera is a pinhole camera: each pixel corresponds to a ray leaving the lens in a particular direction. If we know where the camera is and which way it is pointing, we can follow the ray from any pixel until it hits the ground. Where it lands is where the person is.

Four things fix that ray:

- **Position:** the drone's horizontal position, from satellite navigation (GNSS, such as GPS).
- **Height above the ground** at the target, from the drone's barometer and its take-off height.
- **Orientation:** the camera's heading (from the compass), its tilt below the horizon (from the gimbal and inertial sensors), and any roll.
- **Camera model:** the field of view and resolution, which turn a pixel position into an angle.

<figure>
  <img src="{{ '/assets/img/pixels-to-coordinates/fig1-geometry.svg' | relative_url }}" alt="Side view of a drone 100 m above flat ground with two lines of sight at 60 and 30 degrees below the horizon; a one-degree error spreads to plus or minus 2.3 m at 60 degrees and 7 m at 30 degrees">
  <figcaption>Figure 1. Camera tilt and its error. The shallower the angle, the further a small angular error moves the point on the ground. Author’s illustration.</figcaption>
</figure>

The tilt matters most. A point seen at depression angle θ below the horizon, from height h, lies at a ground distance of h / tan θ. A small tilt error Δθ shifts it by roughly h · Δθ / sin²θ. At 100 metres, one degree of error moves the point about 2.3 metres at a 60° tilt, but 7 metres at 30°. Looking straight down is the most forgiving geometry; looking towards the horizon is the least.

The same geometry sets how much ground the camera covers.

<figure>
  <img src="{{ '/assets/img/pixels-to-coordinates/fig2-footprint.svg' | relative_url }}" alt="Top-down footprints from 100 m: straight down covers a rectangle about 83 by 66 m; at 60 degrees a trapezoid from 21 to 112 m ahead; at 30 degrees a long trapezoid from 89 to 484 m ahead">
  <figcaption>Figure 2. Ground footprint from 100 metres for a 640×512 thermal camera with a 45° × 37° field of view. Author’s calculation.</figcaption>
</figure>

There is a real trade-off. Looking straight down covers about 83 × 66 metres and gives the most accurate positions. Tilting to 30° sweeps a strip nearly 400 metres long, finding more people per minute of flight, but each person is smaller in the image and located less accurately.

## 3. The model

The conversion takes about twenty lines of Python. Pixel coordinates become a direction in the camera's frame; a rotation for heading, tilt and roll turns that into a direction in the world (east, north, up); and the ray is extended until it meets the ground.

```python
import numpy as np

W, H = 640, 512                # thermal sensor, pixels
HFOV = 45.0                    # degrees; typical of a 13 mm lens on a 640x512 thermal core
F = (W / 2) / np.tan(np.radians(HFOV / 2))   # focal length in pixels

def rot(yaw, depression, roll):
    """Rotation from camera frame (x right, y down, z forward) to ENU."""
    y, p, r = np.radians([yaw, depression, roll])
    Rx = lambda a: np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
    Rz = lambda a: np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]])
    C = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]])   # camera axes -> ENU when level and facing North
    # roll about the line of sight, then tilt down about East, then yaw about Up
    return Rz(-y) @ Rx(-p) @ C @ Rz(r)

def ground_point(u, v, alt, yaw, depression, roll=0.0, drone_en=(0.0, 0.0), ground_z=0.0):
    """Intersect the ray through pixel (u,v) with the plane z=ground_z. Returns (E,N) in metres."""
    d_cam = np.array([u - W / 2, v - H / 2, F])
    d = rot(yaw, depression, roll) @ d_cam
    if d[2] >= 0: return None                  # ray points at or above the horizon
    t = (ground_z - alt) / d[2]
    return np.array([drone_en[0] + t * d[0], drone_en[1] + t * d[1]])
```

Three checks confirm the model behaves as it should. Looking straight down from 100 metres, the centre pixel lands directly below the drone, and the edge of the image lands 41.4 metres away, which is 100 × tan 22.5°, half the field of view. Tilted to 45°, the centre pixel lands 100 metres ahead.

**A practical detail:** use the bottom centre of each detection box, not its middle. That is where the person meets the ground; the middle of the box is a point in the air above it, and at oblique angles the difference can be several metres.

## 4. How wrong can it be?

Every input is measured imperfectly. To see how those errors combine, the simulation perturbs each input with random errors of a realistic size, recomputes the position 4,000 times, and records how far each result lands from the true point.

**Table 1: Assumed sensor errors (one standard deviation)**

| Input | Assumed error | Typical source |
|---|---|---|
| Horizontal position | 1.5 m per axis | Single-frequency GNSS |
| Height above the target | 1.5 m | Barometer and take-off reference, flat ground |
| Camera tilt and roll | 1° | Gimbal and inertial sensors |
| Heading | 2° | Magnetic compass |
| Detection box centre | 3 pixels | Detector imprecision |

These are assumptions for a consumer or light-commercial drone, not specifications of any particular model. Better systems, such as those with dual-antenna GNSS heading or real-time kinematic (RTK) positioning, would do substantially better.

### 4.1 Altitude and tilt

<figure>
  <img src="{{ '/assets/img/pixels-to-coordinates/fig3-error-altitude.svg' | relative_url }}" alt="Line chart of 90 percent error radius against altitude from 60 to 130 m. Straight down: 3.6 to 4.9 m. 60 degrees: 4.6 to 7.2 m. 45 degrees: 6.1 to 10.7 m. 30 degrees: 10.1 to 19.4 m">
  <figcaption>Figure 3. Location error by altitude and camera tilt, for a person at the image centre. Author’s simulation.</figcaption>
</figure>

**Table 2: Location error for a person at the image centre**

| Camera tilt | Distance ahead (60 m / 130 m) | 50% radius, 60 m | 90% radius, 60 m | 50% radius, 130 m | 90% radius, 130 m |
|---|---|---|---|---|---|
| 90° (straight down) | 0 m / 0 m | 2.0 m | 3.6 m | 2.5 m | 4.9 m |
| 60° | 35 m / 75 m | 2.5 m | 4.6 m | 3.9 m | 7.2 m |
| 45° | 60 m / 130 m | 3.3 m | 6.1 m | 5.9 m | 10.7 m |
| 30° | 104 m / 225 m | 5.5 m | 10.1 m | 10.6 m | 19.4 m |

Two patterns stand out. First, **tilt matters far more than altitude.** Going from 60 to 130 metres straight down adds barely a metre of error, because GNSS error does not grow with height and angular errors grow only in proportion to it. Going from straight down to 30° roughly quadruples the error. Second, at 30° the target is also 100–225 metres away, so a rescue team has further to travel to a less certain point.

### 4.2 The error budget

<figure>
  <img src="{{ '/assets/img/pixels-to-coordinates/fig4-budget.svg' | relative_url }}" alt="Bar chart of 90 percent error radius at 100 m and 60 degrees from each source alone: camera tilt 3.9 m, heading 3.3 m, GNSS 3.2 m, height 1.4 m, box centre 1.0 m; all together 6.0 m">
  <figcaption>Figure 4. Error budget at 100 m and 60° tilt. Author’s simulation.</figcaption>
</figure>

Running the simulation with one error source at a time shows where the error comes from. At 100 metres and 60°, camera tilt, compass heading and GNSS position contribute almost equally, each producing a 90% error radius of 3–4 metres on its own. Height and detection precision matter less. Together they give about 6 metres, not the 13 metres a simple sum would suggest, because independent errors partly cancel.

This has a practical consequence: **no single upgrade fixes the problem.** Better GNSS alone would cut the total only modestly while tilt and heading errors remain. The gains come from improving all three together.

### 4.3 Uneven ground

The model so far assumes flat ground at a known height. Real disaster zones are not flat: hillsides, rubble and flood debris put the target above or below where the model thinks the ground is. Adding a random error in the target's height shows the effect.

**Table 3: 90% error radius at 100 m, with uncertainty in the target's ground height**

| Ground-height uncertainty | Straight down | 60° | 30° |
|---|---|---|---|
| 0 m | 4.2 m | 6.0 m | 15.4 m |
| 2 m | 4.3 m | 6.2 m | 16.1 m |
| 5 m | 4.3 m | 7.5 m | 20.5 m |
| 10 m | 4.3 m | 11.0 m | 31.9 m |

Looking straight down, ground height barely matters, because the ray is nearly vertical. At 30°, ten metres of height uncertainty doubles the error to over 30 metres. **On hilly or cluttered ground, a terrain model or a near-vertical camera angle is essential.**

## 5. A worked example

<figure>
  <img src="{{ '/assets/img/pixels-to-coordinates/fig5-example.svg' | relative_url }}" alt="Left: thermal frame from 120 m at 60 degrees with twelve people circled where they meet the ground. Right: their computed positions on a map in metres east and north of the drone, from about 76 to 122 m north, each with a 90 percent error ring of 7 to 11 m">
  <figcaption>Figure 5. Twelve people in a HIT-UAV test frame, mapped to ground positions. Author’s calculation.</figcaption>
</figure>

Figure 5 applies the model to a real HIT-UAV test frame taken at 120 metres with a 60° tilt. Each of the twelve labelled people is mapped from the bottom of their box to the ground. Because the dataset has no heading, the camera is assumed to face north, so the positions are relative to the drone rather than true map coordinates.

The people fall into three groups: a cluster of nine about 75–85 metres ahead and 20–30 metres to the left, a pair about 120 metres ahead and 40 metres to the left, and one person about 85 metres ahead and 22 metres to the right. The simulated 90% error radius is about 7 metres for the nearer people and about 11 metres for the furthest pair, who are seen at a shallower angle. On the map, the rings around the cluster overlap: the model can say *where the group is* with confidence, but not which individual is where. For a rescue team, that is usually enough.

## 6. Recommendations

1. **Fly as close to straight down as the search allows.** Use oblique angles to scan wide areas, then confirm promising detections from overhead before sending people.
2. **Calibrate the compass and gimbal before every mission.** Heading and tilt errors are as large as GNSS error, and much cheaper to reduce.
3. **Use better positioning where available.** RTK GNSS and dual-antenna heading cut two of the three main error sources.
4. **Use a terrain model on uneven ground.** Even a coarse elevation model removes most of the height error at oblique angles.
5. **Send a search circle, not a pin.** Every reported position should carry its error radius, so teams know how wide to look. A position quoted to the metre but wrong by twenty invites a search in the wrong place.
6. **Use the bottom of the box.** It is where the person meets the ground.
7. **Validate with real flights.** Place markers at surveyed positions, fly over them at the planned altitudes and angles, and measure the real error. Simulations show what matters; only field tests show how big it is on a given aircraft.

## 7. Conclusion

Finding a person in an image is only useful when it leads a rescuer to the right place. The geometry to do that is simple and well understood; the difficulty lies in errors. On typical drone sensors, positions are good to within about 5 metres looking straight down, and grow to 20 metres or more at shallow angles over uneven ground. Those numbers are small enough to guide a search, but only if the search team is told how uncertain each position is. A detection system for disaster response should therefore report two things for every person it finds: where they probably are, and how wide to look.

## Appendix: Error simulation code

```python
# --- assumed 1-sigma errors (stated in the article) ---
ERR = dict(gps=1.5,      # horizontal position, metres per axis (single-frequency GNSS)
           alt=1.5,      # height above the ground at the target, metres (barometer + takeoff reference)
           pitch=1.0,    # camera depression, degrees (gimbal + IMU)
           roll=1.0,     # degrees
           yaw=2.0,      # heading, degrees (magnetometer)
           pix=3.0,      # pixel error in the box centre
           terrain=0.0)  # extra target-height error, metres (0 = flat ground)

def mc(alt, dep, u=W/2, v=H/2, n=4000, err=ERR, seed=0, only=None):
    rng = np.random.default_rng(seed)
    truth = ground_point(u, v, alt, 0, dep)
    e = {k: (err[k] if (only is None or k == only) else 0.0) for k in err}
    out = []
    for _ in range(n):
        g = ground_point(u + rng.normal(0, e['pix']), v + rng.normal(0, e['pix']),
                         alt + rng.normal(0, e['alt']) + rng.normal(0, e['terrain']),
                         rng.normal(0, e['yaw']), dep + rng.normal(0, e['pitch']), rng.normal(0, e['roll']),
                         (rng.normal(0, e['gps']), rng.normal(0, e['gps'])))
        if g is not None: out.append(np.linalg.norm(g - truth))
    out = np.array(out)
    return dict(cep50=float(np.percentile(out, 50)), cep90=float(np.percentile(out, 90)), range=float(np.linalg.norm(truth)))

def footprint(alt, dep):
    pts = [ground_point(u, v, alt, 0, dep) for u, v in [(0, 0), (W, 0), (W, H), (0, H)]]
    return [None if p is None else [round(float(p[0]), 1), round(float(p[1]), 1)] for p in pts]
```

The full script, including the figures' calculations, extends this with the sweeps over altitude, tilt and ground height reported above.

<div class="references" markdown="1">

## References

- Hartley, R., & Zisserman, A. (2004). *Multiple View Geometry in Computer Vision* (2nd ed.). Cambridge University Press.
- Suo, J., Wang, T., Zhang, X., Chen, H., Zhou, W., & Shi, W. (2023). HIT-UAV: A high-altitude infrared thermal dataset for Unmanned Aerial Vehicle-based object detection. *Scientific Data, 10*, 227. [doi:10.1038/s41597-023-02066-6](https://doi.org/10.1038/s41597-023-02066-6)

</div>
