---
title: "Finding People in the Heat: Fine-Tuning YOLO on Thermal Drone Imagery for HADR"
author: Aadi Singh
tags: [hadr, computer-vision, thermal-imaging, drones, machine-learning]
excerpt: "A reproducible study of adapting an off-the-shelf object detector to thermal drone footage for humanitarian assistance and disaster relief: dataset selection, fine-tuning, search-focused evaluation, and what the results do and do not establish."
kicker: "Machine learning"
thumbnail: /assets/img/thumbs/finding-people-in-the-heat.svg
image: /assets/img/og/finding-people-in-the-heat.jpg
series: thermal-hadr
series_part: 1
---

*Technical report. A step-by-step study of fine-tuning a small object detector to find people in thermal drone imagery, evaluated the way a search team would use it. All results come from runs whose code is included.*

<p class="abstract"><strong>Summary.</strong> Detectors trained on everyday colour photographs are close to blind in thermal drone footage. On the public HIT-UAV test set, a stock COCO-trained YOLO11n found 3.5% of people at a standard confidence threshold, and none from 120–130 metres. Fine-tuning the same 2.6-million-parameter model on 2,029 thermal images, using only a 4-core CPU, raised person recall to 91.0%, cut missed people from 2,519 to 236 out of 2,611, and kept recall at 89.2% even at 120–130 metres. The confidence threshold, not the model alone, sets the balance between missed people and false alarms, and should be chosen per mission phase. The results come from one dataset, one camera and one country, and leakage between video frames may flatter them; field validation on the operator's own sensor and terrain remains essential.</p>

## Key findings

1. **Off-the-shelf models do not transfer to thermal.** A stock YOLO11n missed 96.5% of people in the test set; its person AP50 was 0.107.
2. **A small amount of in-domain data fixes most of the gap.** After fine-tuning, person AP50 rose to 0.901 and recall to 91.0% at a 0.25 threshold.
3. **Altitude costs little after fine-tuning.** Recall was 93.2% at 60–80 m and 89.2% at 120–130 m, against 5.0% and 0.0% for the stock model.
4. **The threshold is a mission decision.** Between thresholds of 0.10 and 0.50, missed people rose from 173 to 540 while false alarms fell from 1,546 to 196.
5. **Accessible compute is enough to start.** Training took about four hours on a CPU with no GPU. Inference took about 45 ms per image on the same machine.
6. **Benchmark scores are an upper bound for the field.** The test set shares one camera, one region and possibly neighbouring video frames with the training set.

## 1. Context: why thermal, and why drones

In the first hours after an earthquake, flood or cyclone, responders need to know where people are. Drones cover ground quickly and reach places vehicles cannot. Thermal (long-wave infrared) cameras see body heat, so they work at night, through light smoke and haze, and against cluttered backgrounds where a person in muddy clothes is hard to see.

Thermal imaging also has limits that shape this study:

- **It does not see through walls, rubble or water.** It finds people who are exposed or partly exposed: on rooftops, in the open, on debris, at the water's surface.
- **Heat contrast changes through the day.** At night a person stands out against cool ground. In the afternoon, sun-heated roads and roofs can be as warm as a body.
- **Resolution is low.** Typical drone thermal cameras are 640×512 pixels. From 100 metres, a person may be 10–20 pixels across.

The objective is therefore practical: a detector that **flags likely people in drone footage for a human operator to check**. It is a triage aid, not an autonomous decision-maker.

<figure>
  <img src="{{ '/assets/img/yolo-thermal/fig1-pipeline.svg' | relative_url }}" alt="Workflow in six steps: choose model, source data, prepare, baseline, fine-tune, evaluate, followed by field validation on your own sensor and terrain">
  <figcaption>Figure 1. Study workflow. Sections 2–7 follow this order. Author’s illustration.</figcaption>
</figure>

## 2. Model selection

The study uses **YOLO11n**, the smallest model in Ultralytics' YOLO11 family (Jocher & Qiu, 2024), for three reasons:

1. **Size and speed.** At about 2.6 million parameters, it suits the edge computers a drone or ground station carries.
2. **Transfer learning.** It is pretrained on COCO (Lin et al., 2014), a large dataset of everyday photographs. Fine-tuning reuses what it already knows about shapes and edges.
3. **Tooling.** Training, evaluation and export to deployment formats such as ONNX and TensorRT take a few lines of code.

**Licensing.** The Ultralytics library and models are released under AGPL-3.0, which requires publishing source code if the software is distributed or offered as a network service, unless an enterprise licence is bought. That is acceptable for research. For an operational system, agencies should check it early or consider permissively licensed detectors such as YOLOX or RT-DETR (both Apache 2.0). The method in this report carries over to either.

## 3. Data

### 3.1 Sourcing

The dataset matters more than the model. It should match the deployment as closely as possible: **same sensor type, same viewpoint, similar altitudes, similar conditions.**

**Table 1: Candidate public datasets**

| Dataset | Sensor | Viewpoint | Relevant classes | Fit for drone HADR |
|---|---|---|---|---|
| **HIT-UAV** (Suo et al., 2023) | Thermal, 640×512 | Drone, 60–130 m, 30–90° camera angle | Person, car, bicycle, other vehicle | **Strong**: right sensor and viewpoint; CC BY 4.0 |
| BIRDSAI (Bondi et al., 2020) | Thermal | Drone, night, conservation areas | Humans, animals | Good for night search; mostly wildlife settings |
| FLIR ADAS | Thermal and colour | Vehicle-mounted, street level | Person, vehicles | Wrong viewpoint for drones |
| HERIDAL | Colour | Drone, wilderness search and rescue | Person | Right task, wrong sensor |
| SeaDronesSee | Colour | Drone, maritime | Swimmers, boats | Strong for maritime SAR, but not thermal |

**HIT-UAV** is the closest match. It contains 2,898 thermal frames extracted from drone video over schools, car parks, roads and playgrounds, at 60–130 metres, with labelled bounding boxes, under a CC BY 4.0 licence.

Four checks apply to any candidate dataset:

- **Licence.** Can it be used, modified and deployed?
- **Label quality.** Are small, distant people actually labelled? Inspect a few hundred images.
- **Coverage.** Does it span the altitudes, angles, times of day and terrain of the intended operation?
- **Leakage.** If frames come from the same videos, near-identical frames can fall into both training and test sets and inflate scores. HIT-UAV does not, as far as the repository shows, document how frames were split, so its test scores should be read as optimistic.

### 3.2 Profile

**Table 2: Labelled objects per split**

| Split | Images | Person | Car | Bicycle | Other vehicle |
|---|---|---|---|---|---|
| Train | 2,029 | 8,533 | 5,253 | 3,630 | 102 |
| Validation | 290 | 1,168 | 719 | 554 | 12 |
| Test | 579 | 2,611 | 1,339 | 796 | 34 |

<figure>
  <img src="{{ '/assets/img/yolo-thermal/fig2-dataset.svg' | relative_url }}" alt="Bar charts. Training objects by class: person 8,533, car 5,253, bicycle 3,630, other vehicle 102. People labelled by altitude across all splits: 60 m 6,268; 70 m 994; 80 m 1,316; 90 m 429; 100 m 811; 110 m 833; 120 m 663; 130 m 998">
  <figcaption>Figure 2. People are the most common class, but the data is skewed towards 60 m, and "other vehicle" is too rare to learn well. Source: HIT-UAV label files.</figcaption>
</figure>

Two features of the data shape the evaluation. First, nearly half of all labelled people were captured at 60 m, so an overall score is dominated by the easiest altitude; results must be broken down by altitude. Second, each filename encodes flight altitude and camera angle (for example, `0_100_30_0_03280.jpg` was taken at 100 m with a 30° camera angle), which makes that breakdown possible.

### 3.3 Preparation

Get the data:

```bash
git clone --depth 1 https://github.com/suojiashun/HIT-UAV-Infrared-Thermal-Dataset hit-uav
```

The repository provides images (`normal_json/{train,val,test}`), annotations in several formats, and YOLO-format labels (`yolo_labels/{train,val,test}`).

**Verify the class mapping.** YOLO label files use numbers, not names. Counting labels per number and comparing them with the named JSON annotations confirms 0 = Person, 1 = Car, 2 = Bicycle, 3 = OtherVehicle. The JSON also has a "DontCare" category for ambiguous regions, which the YOLO labels omit. A silent mismatch here produces a model that confidently calls cars "people".

Arrange the files in the layout YOLO expects and write a config file:

```python
# prep.py: link HIT-UAV images and YOLO labels into images/ and labels/ folders
import os, sys
src, dst = sys.argv[1], sys.argv[2]
for split in ["train", "val", "test"]:
    for kind in ["images", "labels"]:
        os.makedirs(f"{dst}/{kind}/{split}", exist_ok=True)
    for f in sorted(os.listdir(f"{src}/normal_json/{split}")):
        if not f.endswith(".jpg"):
            continue
        stem = f[:-4]
        os.symlink(f"{src}/normal_json/{split}/{f}", f"{dst}/images/{split}/{f}")
        label = f"{src}/yolo_labels/{split}/{stem}.txt"
        if os.path.exists(label):
            os.symlink(label, f"{dst}/labels/{split}/{stem}.txt")
```

```yaml
# hituav.yaml
path: /path/to/hituav
train: images/train
val: images/val
test: images/test
names: {0: Person, 1: Car, 2: Bicycle, 3: OtherVehicle}
```

## 4. Baseline

Before training, measure a stock COCO-trained model. This shows whether fine-tuning is needed and gives a reference point. COCO's "person" is also class 0, so the stock model can be scored directly on the people in the thermal test set.

**Table 3: Stock YOLO11n (COCO weights), people only, confidence threshold 0.25**

| Altitude | People | Recall | Missed | False alarms | AP50 |
|---|---|---|---|---|---|
| 60–80 m | 1,690 | 5.0% | 1,605 | 42 | 0.190 |
| 90–110 m | 541 | 1.3% | 534 | 50 | 0.026 |
| 120–130 m | 380 | 0.0% | 380 | 19 | 0.031 |
| **All** | **2,611** | **3.5%** | **2,519** | **111** | **0.107** |

**The stock model misses almost everyone.** It has never seen a person rendered as a small warm shape from a hundred metres up. Fine-tuning is essential.

## 5. Training

### 5.1 Configuration

```python
from ultralytics import YOLO

model = YOLO("yolo11n.pt")                 # COCO-pretrained weights
model.train(
    data="hituav.yaml",
    imgsz=640,                             # native width of the thermal frames
    epochs=100, patience=30,               # full schedule; stop early if no gain
    batch=16, device="cpu", workers=4, cache="ram",
    seed=0, deterministic=True,
)
```

**Table 4: Training set-up**

| Setting | Value | Rationale |
|---|---|---|
| Model | YOLO11n, COCO-pretrained | Small and edge-friendly; transfer learning |
| Image size | 640 | People are tiny; downscaling would erase them |
| Augmentation | Ultralytics defaults (mosaic, scale, translate, flip) | Colour augmentations have little effect on single-channel thermal, which is harmless |
| Hardware | 4-core CPU, no GPU | Shows what is possible with minimal resources |
| Selection | Best epoch on the validation split | The test split is never used for training or selection |

### 5.2 Two runs

Two runs were made with the same seed and settings:

- **Run A** used a 1.6-hour time budget. Ultralytics compresses the learning-rate schedule to fit, which gave 15 epochs.
- **Run B** used the full 100-epoch schedule. Compute limits stopped it after 35 epochs, about 4 hours, with one restart from a checkpoint. The best validation score came at epoch 34, and **that checkpoint is the model reported in this study.**

<figure>
  <img src="{{ '/assets/img/yolo-thermal/fig3-training.svg' | relative_url }}" alt="Line chart of validation mAP50 by epoch. Run A rises from 0.50 to 0.82 over 15 epochs. Run B, on the 100-epoch schedule, rises more slowly and noisily, reaching 0.857 at epoch 34, with a checkpoint restart after epoch 19">
  <figcaption>Figure 3. Validation accuracy during training. Run B was still improving when stopped, so its results are a lower bound on what full training would reach. Source: author's training runs.</figcaption>
</figure>

On a single modern GPU, the full 100-epoch schedule typically takes under an hour, and should improve on the results below.

## 6. Evaluation method

### 6.1 Standard metrics

Detectors are usually scored by **mean average precision (mAP)**. Detections are ranked by confidence and matched to labelled boxes; a detection is correct if its box overlaps a labelled box enough, measured by **intersection over union (IoU)**. Average precision summarises the precision–recall trade-off across all confidence levels.

- **AP50 / mAP50** uses an IoU threshold of 0.5: the box must roughly cover the object.
- **AP50-95 / mAP50-95** averages over thresholds from 0.5 to 0.95: the box must also be tight.

For HADR, AP50 matters more. A responder needs to know *that* a person is at a spot, not their exact outline. Tight boxes are also hard to achieve on objects a few pixels wide.

```python
YOLO("best.pt").val(data="hituav.yaml", split="test")
```

### 6.2 Search-focused metrics

A single mAP number hides what a search team needs, so the study adds a person-only evaluation (script in Appendix B):

- **Recall at an operating threshold.** Of the people present, what share are flagged? In a search, **a miss can cost a life**, so recall comes first.
- **Misses and false alarms as counts.** "236 people missed out of 2,611" is concrete in a way "91% recall" is not. False alarms also cost: each takes an operator's attention, and too many cause alarm fatigue.
- **Results by altitude.** Higher flight covers more ground but makes people smaller. Mission planners need to know where performance falls away.
- **A threshold sweep.** The confidence threshold is an operational setting, not a fixed property of the model.

Each detection is matched to at most one labelled person (IoU ≥ 0.5), in order of confidence.

## 7. Results

All results are on the **test split** (579 images, 2,611 people), which played no part in training or model selection.

### 7.1 Before and after

**Table 5: Person detection, confidence threshold 0.25**

| Model | Person AP50 | Recall | Precision | Missed (of 2,611) | False alarms |
|---|---|---|---|---|---|
| Stock YOLO11n (COCO) | 0.107 | 3.5% | 45.3% | 2,519 | 111 |
| **Fine-tuned (Run B, epoch 34)** | **0.901** | **91.0%** | **75.9%** | **236** | **753** |

Missed people fell by more than 90%. False alarms rose, from 111 to 753, but the stock model made very few detections of any kind, so its low false-alarm count is not a strength. In practice, 753 false alarms across 579 frames is about 1.3 per frame for an operator to dismiss; Section 7.3 shows how to trade that down.

<figure>
  <img src="{{ '/assets/img/yolo-thermal/fig4-samples.jpg' | relative_url }}" alt="Three thermal test frames at 60, 110 and 120 metres, shown three ways: labelled people, stock model detections and fine-tuned detections. The stock model finds 0 of 12, 0 of 15 and 0 of 12 people. The fine-tuned model finds 12 of 12, 12 of 15 and 10 of 12">
  <figcaption>Figure 4. Three test frames. Left: labelled people. Centre and right: detections at confidence 0.25; white boxes are correct, red boxes are false alarms. Most red boxes in tight groups appear to be near-misses on clustered people rather than detections of empty ground. Source: HIT-UAV test images; author's model outputs.</figcaption>
</figure>

### 7.2 By altitude

<figure>
  <img src="{{ '/assets/img/yolo-thermal/fig5-altitude.svg' | relative_url }}" alt="Grouped bar chart of person recall. All altitudes: stock 3.5%, fine-tuned 91.0%. 60–80 m: 5.0% and 93.2%. 90–110 m: 1.3% and 85.2%. 120–130 m: 0.0% and 89.2%">
  <figcaption>Figure 5. Person recall by flight altitude at confidence 0.25. Source: author's evaluation.</figcaption>
</figure>

**Table 6: Fine-tuned model by altitude, confidence threshold 0.25**

| Altitude | People | Recall | Precision | Missed | False alarms | AP50 |
|---|---|---|---|---|---|---|
| 60–80 m | 1,690 | 93.2% | 78.1% | 115 | 441 | 0.921 |
| 90–110 m | 541 | 85.2% | 69.4% | 80 | 203 | 0.824 |
| 120–130 m | 380 | 89.2% | 75.7% | 41 | 109 | 0.898 |

Performance holds up well with altitude. The middle band scores slightly lower than the highest one, which is unlikely to be a real effect of altitude: the two higher bands contain only 541 and 380 people, from a small number of flights, so differences of a few points between them are within the noise of scene and clip selection. The robust conclusion is that, on this data, flying at 120–130 m instead of 60–80 m cost a few points of recall in exchange for much wider ground coverage.

### 7.3 Choosing the threshold

<figure>
  <img src="{{ '/assets/img/yolo-thermal/fig6-threshold.svg' | relative_url }}" alt="Two charts. Left: as the confidence threshold rises from 0.10 to 0.50, recall falls from 93.4% to 79.3% and precision rises from 61.2% to 91.4%. Right: missed people rise from 173 to 540 while false alarms fall from 1,546 to 196">
  <figcaption>Figure 6. The trade-off between missed people and false alarms. Source: author's evaluation.</figcaption>
</figure>

**Table 7: Fine-tuned model at different confidence thresholds (all altitudes)**

| Threshold | Recall | Precision | Missed | False alarms | False alarms per frame |
|---|---|---|---|---|---|
| 0.10 | 93.4% | 61.2% | 173 | 1,546 | 2.7 |
| 0.25 | 91.0% | 75.9% | 236 | 753 | 1.3 |
| 0.40 | 86.6% | 85.6% | 349 | 381 | 0.7 |
| 0.50 | 79.3% | 91.4% | 540 | 196 | 0.3 |

This is the table an operations officer should read. Moving from 0.25 to 0.10 finds 63 more people at the cost of about 800 more false alarms. Moving to 0.50 cuts false alarms by three-quarters but misses one person in five. **For an initial wide-area search, 0.10–0.25 is defensible; 0.50 is not.** Later, when operators are tired or confirming specific sites, 0.40 may be the better balance.

### 7.4 All classes

<figure>
  <img src="{{ '/assets/img/yolo-thermal/fig7-classes.svg' | relative_url }}" alt="Horizontal bar chart of AP50 and AP50-95 by class. Person 0.901 and 0.461. Car 0.968 and 0.710. Bicycle 0.906 and 0.556. Other vehicle 0.705 and 0.503">
  <figcaption>Figure 7. Standard detection metrics by class on the test set. Source: Ultralytics evaluation of the fine-tuned model.</figcaption>
</figure>

Cars, the largest and most distinct objects, are easiest. People score high on AP50 but low on AP50-95: the model finds them reliably but struggles to draw tight boxes around objects a few pixels wide, which matters little for HADR. "Other vehicle" has only 102 training and 34 test examples, so its score is weak and unreliable; a deployment would merge it into a broader vehicle class or collect more data. The mean over classes is mAP50 0.870 and mAP50-95 0.558.

### 7.5 Effect of training length

**Table 8: Run A (15 epochs, compressed schedule) against Run B (best of 35 epochs, full schedule), test split**

| Metric | Run A | Run B |
|---|---|---|
| mAP50, all classes | 0.860 | 0.870 |
| mAP50-95, all classes | 0.534 | 0.558 |
| Person AP50 | 0.900 | 0.901 |
| Person recall at 0.25 | 89.7% | 91.0% |
| Person precision at 0.25 | 82.9% | 75.9% |
| Missed / false alarms at 0.25 | 270 / 482 | 236 / 753 |
| Recall at 120–130 m | 85.3% | 89.2% |
| Other vehicle AP50 | 0.677 | 0.705 |

More training improved box tightness (mAP50-95) and the rarest class, but **left person AP50 essentially unchanged.** The two models sit at different points on nearly the same precision–recall curve: Run B is more willing to fire at a given threshold. The practical lesson is that a short fine-tune already captures most of the gain for person detection, and that comparisons between models at a fixed threshold should be read alongside AP, not instead of it.

### 7.6 Speed

On the same 4-core CPU, inference took about 45 ms per 640×512 image in batched evaluation, roughly 20 frames per second, before any optimisation such as ONNX export or quantisation. Speeds on drone or ground-station hardware will differ and must be measured there.

## 8. Limitations

- **Incomplete training.** Run B stopped at epoch 35 of 100 while still improving. Reported results are a lower bound for this method.
- **Possible leakage.** HIT-UAV frames come from video, and the split method is undocumented. If neighbouring frames of the same scene fall into both training and test sets, test scores are optimistic. Performance on new footage is likely to be lower.
- **Narrow domain.** One camera, urban and campus scenes, one country. No floods, rubble, forest or maritime scenes.
- **Single seed.** One run per configuration; no confidence intervals. Differences of a point or two should not be over-interpreted.
- **Lenient matching.** IoU ≥ 0.5 on objects a few pixels wide is sensitive to small box offsets, and clustered people produce near-miss false alarms (Figure 4).

## 9. Recommendations: from benchmark to field

<figure>
  <img src="{{ '/assets/img/yolo-thermal/fig8-field.svg' | relative_url }}" alt="Two-column diagram. Established by this study: fine-tuning works, holds at 120–130 m, about 45 ms per image on a CPU, threshold trades misses for alarms, small model. Still required: validate on own sensor and terrain, test across time of day, set threshold per mission phase, geolocate detections, benchmark on the edge device, keep a human in the loop and protect data">
  <figcaption>Figure 8. What this study establishes, and what remains before operational use. Author’s illustration.</figcaption>
</figure>

1. **Validate on your own sensor and terrain.** Collect and label even a few hundred frames from the actual platform and environment, then fine-tune again. Floodwater, rubble, forest and desert all look different in thermal.
2. **Test across the times of day you will fly.** Sun-warmed surfaces reduce contrast between people and their surroundings.
3. **Set the threshold deliberately for each mission phase,** and record it. Lower early in a search; higher when confirming.
4. **Turn detections into locations.** A box becomes useful only as a position on a map, which requires the drone's position, altitude, attitude and camera geometry.
5. **Benchmark on the edge device.** Export to ONNX or TensorRT and measure frame rate with the live camera feed running.
6. **Keep a human in the loop and protect the data.** The detector should prioritise footage for an operator, never declare an area clear. "No detection" must never be read as "no one there". Thermal footage of people in distress is sensitive; agree in advance who can see it, how long it is kept and how it is protected, in line with humanitarian data-protection principles.

## 10. Conclusion

A generic detector is nearly useless on thermal drone footage, and a modest amount of in-domain data changes that dramatically. A 2.6-million-parameter model, a public dataset and a few hours on a CPU took person recall from 3.5% to 91%, and from zero to 89% at the highest altitudes tested. The second lesson concerns evaluation: for HADR, measure what a search team needs (people missed, false alarms, performance at the planned altitude, and the effect of the threshold) rather than a single leaderboard number. The third is caution: these are benchmark results on one dataset, and the path to the field runs through validation on the operator's own sensor, terrain and conditions.

## Appendix A: Reproducing this study

**Environment.** Python 3.13, PyTorch 2.15.0 (CPU), Ultralytics 8.4.224, 4 CPU cores, no GPU.

**Steps.**

1. Clone HIT-UAV and run `prep.py <hit-uav dir> <output dir>` (Section 3.3).
2. Measure the baseline: `python person_eval.py yolo11n.pt <output dir> 0 baseline.json`.
3. Train with the configuration in Section 5.1.
4. Evaluate all classes with `YOLO("runs/.../weights/best.pt").val(data="hituav.yaml", split="test")`.
5. Evaluate people with `python person_eval.py runs/.../weights/best.pt <output dir> 0 finetuned.json`.

## Appendix B: Person-focused evaluation script

```python
"""Person-focused evaluation for HADR: AP50, recall/precision at an operating threshold,
broken down by flight altitude (parsed from HIT-UAV filenames: <x>_<altitude>_<angle>_...)."""
import sys, os, json, numpy as np
from ultralytics import YOLO
weights, data_dir, person_cls = sys.argv[1], sys.argv[2], int(sys.argv[3])
out = sys.argv[4] if len(sys.argv) > 4 else None
OP_CONF = 0.25
model = YOLO(weights)
img_dir, lab_dir = f"{data_dir}/images/test", f"{data_dir}/labels/test"

def iou(a, b):  # a: (4,), b: (N,4) xyxy
    x1=np.maximum(a[0],b[:,0]); y1=np.maximum(a[1],b[:,1]); x2=np.minimum(a[2],b[:,2]); y2=np.minimum(a[3],b[:,3])
    inter=np.clip(x2-x1,0,None)*np.clip(y2-y1,0,None)
    return inter/((a[2]-a[0])*(a[3]-a[1])+(b[:,2]-b[:,0])*(b[:,3]-b[:,1])-inter+1e-9)

recs=[]   # per detection: (conf, tp, group)
ngt={}    # gt persons per group
for f in sorted(os.listdir(img_dir)):
    alt=int(f.split('_')[1]); grp='60–80 m' if alt<=80 else ('90–110 m' if alt<=110 else '120–130 m')
    gts=[]
    lp=f"{lab_dir}/{f[:-4]}.txt"
    if os.path.exists(lp):
        for line in open(lp):
            c,x,y,w,h=map(float,line.split())
            if int(c)==0: gts.append([(x-w/2)*640,(y-h/2)*512,(x+w/2)*640,(y+h/2)*512])
    gts=np.array(gts).reshape(-1,4); ngt[grp]=ngt.get(grp,0)+len(gts)
    r=model.predict(f"{img_dir}/{f}",conf=0.001,iou=0.6,classes=[person_cls],imgsz=640,verbose=False,max_det=300)[0]
    boxes=r.boxes.xyxy.cpu().numpy(); confs=r.boxes.conf.cpu().numpy()
    used=np.zeros(len(gts),bool)
    for i in np.argsort(-confs):
        tp=0
        if len(gts):
            ious=iou(boxes[i],gts); ious[used]=0; j=ious.argmax()
            if ious[j]>=0.5: used[j]=True; tp=1
        recs.append((float(confs[i]),tp,grp))

def stats(sel,op=OP_CONF):
    rs=sorted([r for r in recs if r[2] in sel],key=lambda r:-r[0]); n=sum(ngt[g] for g in sel)
    tp=np.cumsum([r[1] for r in rs]); fp=np.cumsum([1-r[1] for r in rs])
    rec=tp/max(n,1); prec=tp/np.maximum(tp+fp,1)
    mprec=np.maximum.accumulate(prec[::-1])[::-1] if len(prec) else prec
    ap=np.mean([mprec[rec>=t].max() if (rec>=t).any() else 0 for t in np.linspace(0,1,101)])
    k=sum(1 for r in rs if r[0]>=op)
    return dict(gt=n, AP50=round(float(ap),3),
                recall=round(float(rec[k-1]) if k else 0.0,3),
                precision=round(float(prec[k-1]) if k else 0.0,3),
                missed=int(n-(tp[k-1] if k else 0)),
                false_alarms=int(fp[k-1]) if k else 0)
groups=['60–80 m','90–110 m','120–130 m']
res={'all':stats(groups)}; res.update({g:stats([g]) for g in groups})
res['sweep']={str(t):stats(groups,t) for t in (0.1,0.25,0.4,0.5)}
print(json.dumps(res,indent=1,ensure_ascii=False))
if out: json.dump(res,open(out,'w'),indent=1,ensure_ascii=False)
```

<div class="references" markdown="1">

## References

- Bondi, E., et al. (2020). BIRDSAI: A dataset for detection and tracking in aerial thermal infrared videos. *Proceedings of the IEEE/CVF Winter Conference on Applications of Computer Vision (WACV).*
- Jocher, G., & Qiu, J. (2024). *Ultralytics YOLO11.* [github.com/ultralytics/ultralytics](https://github.com/ultralytics/ultralytics)
- Lin, T.-Y., et al. (2014). Microsoft COCO: Common objects in context. *European Conference on Computer Vision (ECCV).*
- Suo, J., Wang, T., Zhang, X., Chen, H., Zhou, W., & Shi, W. (2023). HIT-UAV: A high-altitude infrared thermal dataset for Unmanned Aerial Vehicle-based object detection. *Scientific Data, 10*, 227. [doi:10.1038/s41597-023-02066-6](https://doi.org/10.1038/s41597-023-02066-6)

</div>
