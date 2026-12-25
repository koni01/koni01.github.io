# Deep Learning-Based Multitemporal Spatial Analytics for Assessing Reclamation Compliance of Coal Mining Permits in Kalimantan with Satellite Images

**U-Net classification of topsoil, subsoil, vegetation, coal bodies, and water bodies — Hulu Tapin, South Kalimantan, 2016–2021**

This page presents the deep-learning work behind the peer-reviewed paper below, following the published paper exactly for methods, tables, and results. It lives inside the portfolio website repository, so no separate repository is needed.

## Paper

> **Prasetya, K.D.; Tsai, F.** Deep Learning-Based Multitemporal Spatial Analytics for Assessing Reclamation Compliance of Coal Mining Permits in Kalimantan with Satellite Images. *Remote Sensing* **2025**, *17*, 3477.
> DOI: https://doi.org/10.3390/rs17203477
> Link: https://www.mdpi.com/2072-4292/17/20/3477
>
> Authors: Koni D. Prasetya (International Ph.D. Program in Environmental Science and Technology, National Central University, Taiwan) and Fuan Tsai (Center for Space and Remote Sensing Research, National Central University, Taiwan; correspondence: ftsai@csrsr.ncu.edu.tw). Both authors contributed equally.
> Received 15 September 2025; revised 11 October 2025; accepted 14 October 2025; published 18 October 2025. Open access, CC BY 4.0.
>
> **Keywords:** deep learning; land cover classification; spatial analytics; reclamation compliance; coal mining areas; Sentinel-2; remote sensing; geomatics

## What this project does

Open-cast mining strips vegetation, then topsoil, then subsoil, before coal is extracted. Reclamation reverses that sequence: subsoil and topsoil are restored, then revegetated — in Kalimantan commonly with Bamboo, Rain Tree, Albizia, Cajuput Tree, Solomon Albizia, and Pula Tree.

This project tracks that sequence from space, year by year, and links it to coal mining permit boundaries, so reclamation can be checked against mining activity inside each permit — not just mapped as land cover.

Reclamation is a legal obligation in Indonesia under Law No. 4/2009 on Mineral and Coal Mining and Ministerial Regulation No. 7/2014. Permit holders must implement approved reclamation before recovering financial guarantees.

## Theory — why topsoil and subsoil?

Open-cast mining removes land cover in a fixed sequence: vegetation first, then topsoil (the fertile, moisture-retaining layer), then subsoil, then coal. Reclamation must reverse it: subsoil is reshaped, topsoil is respread, and vegetation is replanted. Each stage has a different spectral signature in Sentinel-2 imagery — vegetation is bright in near-infrared, coal responds strongly in short-wave infrared, water is dark in SWIR, and topsoil retains more moisture than subsoil, which shifts its reflectance.

That sequence is what makes compliance checkable from space. A single land-cover map only shows a snapshot; a **multitemporal** series shows the direction of travel inside each permit. Transitions such as Vegetation → Subsoil signal new disturbance, while Subsoil → Topsoil → Vegetation signal reclamation in progress. The paper turns those transitions into two permit-level indicators: the Reclamation Activity Index (RAI, from NDVI change) and the Compliance Ratio (CR, reclaimed area divided by mined area).

![Land-cover composition 2016-2021, from Table 8 of the paper](figure_landcover_2016_2021.svg)

*Figure: real data — land-cover composition of the 8,469.30 ha study area, 2016–2021, plotted from Table 8 of Remote Sensing 17, 3477. Vegetation falls to its lowest share in 2019 as subsoil peaks; topsoil peaks in 2020 as reclamation expands.*

## How to read the output

- **Vegetation share falling + subsoil rising** = disturbance expanding faster than reclamation (2016–2019 in the figure).
- **Topsoil share rising** = respreading under way, an early reclamation signal before vegetation returns (peak 11.5% in 2020).
- **RAI > 0** for a permit = reclamation-dominated change between two dates; **RAI < 0** = disturbance-dominated.
- **CR ≥ 0.70** = most disturbed area reclaimed (Excellent); **CR < 0.40** = reclamation lags far behind mining (Poor). Read CR together with absolute areas — a high ratio on a tiny mined area is less representative.

## Validation ideas

- Compare classified transitions against permit reclamation reports and field audit records for the same years.
- Check topsoil/subsoil separation with higher-resolution UAV or hyperspectral samples in transitional zones, where Sentinel-2 mixed pixels are most common.
- Re-run the classification on later Sentinel-2 years (2022 onward) to see whether the 2019–2020 turning point held.
- Cross-check vegetation recovery with an independent NDVI time series, so the conclusion does not rest on one classifier alone.

## Study area and data

- **Area:** Hulu Tapin coal mining corridor, Tapin and South Hulu Sungai Regencies, South Kalimantan, Indonesia, about 115°10′–115°15′ E. The area holds roughly 8 billion tons of coal deposits, with a single concession holding over 3.5 million tons.
- **Terrain:** Tapin is predominantly flat — 67.34% of its area lies 0–7 m above sea level, and 82.93% has gradients of 0–2%.
- **Context:** coal mining contributed about 21.3% of South Kalimantan's GDP in 2021, and mining and quarrying rose from 19.06% of provincial GRDP in 2019 to a peak of 32.05% in 2022 (30.82% in 2023).
- **Period:** 2016–2021.
- **Satellite data:** Sentinel-2, ESA Copernicus Open Access Hub. Level-1C images with minimal cloud cover, atmospherically corrected to Level-2A (BOA reflectance) with Sen2Cor (v2.12). Acquisition dates were not uniform, because cloud cover near the equator limits consistent seasonal coverage.
- **Input:** 9 Sentinel-2 spectral bands (10 m and 20 m) + 7 spectral indices = **16 composite bands**.
- **Spectral indices (Formulas 1–7 in the paper):** NDVI, NDCI, BAI, SAVI (L = 0.5), NDWI, BSI, NDMI.
- **Reference data:** adjusted topographic map from the Ministry of Environment and Forestry, Indonesia. The confusion matrix was built over the full area of interest, not from sample points only.
- **Total study area in the reported land-cover statistics:** 8,469.30 ha.
- **Data availability (paper):** Sentinel-2 images from the ESA Copernicus Open Access Hub.

## Classes and training distribution

| Class | Training distribution (Table 2) | Why it matters |
|---|---|---|
| Topsoil | 17% | Stripped first, restored first in reclamation; retains more moisture than subsoil |
| Subsoil | 16% | Exposed by mining; its expansion signals active disturbance |
| Vegetation | 40% | Dominant class; loss signals disturbance, regrowth signals reclamation |
| Coal Body | 10% | Exposed coal; high response in SWIR bands |
| Water Body | 17% | Pit flooding; weak in SWIR, must be drained for mining to proceed |

False-colour composites (SWIR1, SWIR2, Red) and (SWIR1, NIR, Red) help separate topsoil from subsoil, which look similar in true colour. Vegetation shows stronger reflectance in NIR; coal bodies respond strongly in SWIR; water bodies appear weak in SWIR.

## Model

- **Architecture:** U-Net with a **ResNet-34** backbone, for semantic segmentation (contracting + expansive path).
- **Training data:** 205 Sentinel-2 images, cropped into 256 × 256-pixel tiles with a 128-pixel stride, producing **6,931 training patches**. Representative square tiles were drawn around mining areas across Kalimantan, using the adjusted topographic map as a guide.
- **Split:** 10% of the dataset used for validation.
- **Training:** 200 epochs, batch size 8, learning rate 0.001. Implemented in ArcGIS Pro 3.5 (Export Training Data for Deep Learning / Train Deep Learning Model workflows). Regularisation such as Dropout and L2 was not explicitly used; ArcGIS Pro's built-in optimisation managed weight adjustments.
- **Evaluation:** confusion matrix with Overall Accuracy, Kappa, Producer's Accuracy (PA) and User's Accuracy (UA) per class.

## Results — as reported in the paper

### Classification accuracy

| Method | Overall Accuracy | Kappa |
|---|---|---|
| **U-Net (deep learning)** | **0.94** | **0.91** |
| SVM | 0.89 | 0.84 |
| Maximum Likelihood | 0.87 | 0.81 |

*Note: the paper's Conclusions section states 0.95 accuracy; the Abstract, Table 6, and Table 7 all report 0.94 / Kappa 0.91, which is the figure used here.*

### Confusion matrix (Table 7, pixel counts)

| Predicted \ Actual | Topsoil | Subsoil | Vegetation | Coal Body | Water Body | Total | UA |
|---|---|---|---|---|---|---|---|
| Topsoil | 93,551 | 1,328 | 1,376 | 13 | 380 | 96,648 | 0.97 |
| Subsoil | 656 | 192,363 | 1,630 | 450 | 480 | 195,579 | 0.98 |
| Vegetation | 1,300 | 19,380 | 421,826 | 610 | 610 | 455,426 | 0.93 |
| Coal Body | 31 | 1,560 | 980 | 24,560 | 105 | 27,236 | 0.90 |
| Water Body | 220 | 47 | 710 | 50 | 21,204 | 22,231 | 0.95 |
| **Total** | **107,458** | **214,678** | **426,522** | **25,683** | **22,779** | **797,120** | |
| **PA** | **0.87** | **0.90** | **0.99** | **0.96** | **0.93** | | |

- **Vegetation:** PA 0.99, UA 0.93 — easiest class, and dominant (>50% of the area).
- **Subsoil:** UA 0.98, PA 0.90 — mixed with vegetation and topsoil.
- **Topsoil:** PA 0.87, UA 0.97 — usually mixed with subsoil.
- **Coal Body:** PA 0.96, UA 0.90. **Water Body:** PA 0.93, UA 0.95.

### Multitemporal land cover, 2016–2021 (Table 8, % of 8,469.30 ha)

| Year | Topsoil | Subsoil | Vegetation | Coal Body | Water Body |
|---|---|---|---|---|---|
| 2016 | 1.8% | 18.0% | 71.2% | 7.0% | 2.0% |
| 2017 | 3.7% | 18.6% | 69.7% | 5.0% | 3.0% |
| 2018 | 7.1% | 26.9% | 61.8% | 2.5% | 1.6% |
| 2019 | 3.4% | 40.8% | 51.8% | 2.7% | 1.3% |
| 2020 | 11.5% | 23.1% | 59.4% | 3.3% | 2.7% |
| 2021 | 7.0% | 28.2% | 58.1% | 3.8% | 3.0% |

Vegetation fell from 71.2% in 2016 to 51.8% in 2019 as subsoil expanded to 40.8% in 2019. Topsoil peaked at 11.5% in 2020 and fell to 7% in 2021. Water bodies ranged from 3% (2017) to 1.3% (2019).

## Reclamation Activity Index (RAI)

RAI compares NDVI (NIR − Red) between two dates, so it tracks change rather than a single-date vegetation level:

```
RAI = [(NIRpost − REDpost) − (NIRpre − REDpre)] / [(NIRpost + REDpost) + (NIRpre + REDpre)]
```

- RAI > 0: reclamation dominated. RAI < 0: mining / vegetation disturbance dominated.

| RAI range | Class | Interpretation |
|---|---|---|
| > 0.3 | High Reclamation | Strong NDVI increase; large-scale restoration |
| 0 to 0.3 | Moderate Reclamation | Partial recovery or early vegetation regrowth |
| 0 | Stable / Neutral | Minimal change; stable cover or minor transitions |
| −0.3 to 0 | Moderate Disturbance | Vegetation loss; early mining or land clearance |
| < −0.3 | High Disturbance | Severe degradation; active or expanding mining |

Average RAI was predominantly negative for KB (−0.028), AM (−0.020), and BE (−0.017), and close to zero for MU (−0.002) and B2 (−0.005) — reclamation lagged mining year by year for those holders, even when total reclamation later rose.

## Compliance Ratio (CR)

```
CR = Total Area of Reclamation Activity / Total Area of Mining Activity
```

Transition categories (Table 4):

- **Mining activity:** Topsoil → Subsoil / Coal / Water; Subsoil → Coal / Water; Vegetation → Topsoil / Subsoil / Coal / Water; Coal → Subsoil / Water; Water → Subsoil / Coal.
- **Reclamation activity:** Topsoil → Vegetation; Subsoil → Topsoil / Vegetation; Coal → Topsoil / Vegetation; Water → Topsoil / Vegetation.

| CR | Classification | Description |
|---|---|---|
| CR ≥ 0.70 | Excellent | Most of the disturbed area has been reclaimed |
| 0.40 ≤ CR < 0.70 | Moderate | Reclamation effort is present but insufficient |
| CR < 0.40 | Poor | Reclamation lags far behind mining |

CR across nine permit holders ranged from **0.32 to 1.44**:

- **Excellent:** AS 1.44 (small mining area, so less representative), BR 0.75 (37.42 ha reclaimed), EL 0.73 (530.85 ha reclaimed)
- **Moderate:** MU 0.67, B2 0.66 (mined 1,155.87 ha, reclaimed 768.90 ha), B1 0.60, BE 0.51
- **Poor:** AM 0.41 (mined 1,170.85 ha, reclaimed 485.36 ha), KB 0.32 — reclamation only began in 2019–2020, after mining had expanded from 2017–2018

A turning point appeared in 2019–2020, when reclamation exceeded mining for almost all permit holders. The paper's trend also aligns with PT Kaltim Prima Coal's reported reclamation, which fell to 1,085.4 ha in 2019 before rising to 1,697.48 ha (2020) and 1,683.79 ha (2021).

## Honest limitations

- The 0.94 overall accuracy is partly influenced by the dominance of vegetation. Topsoil and subsoil remain the hardest classes to separate.
- Topsoil and subsoil are spectrally similar in Sentinel-2, are often stripped and mixed in transitional zones, and produce mixed pixels at class boundaries. Higher-resolution UAV or hyperspectral data could improve this separation.
- Sentinel-2 at 10–20 m can miss small features such as narrow haul roads.
- Errors remain mainly in reclaimed areas, where young vegetation or bare soil can be misclassified.
- This is a satellite-based monitoring tool. It supports, but does not replace, field audits.

## Data and model — hosted on Google Drive

The dataset, training data, and trained model are too large for GitHub (GitHub blocks individual files over 100 MB). They are hosted on Google Drive instead, and this page links to them.

- **Dataset / training data / model (Google Drive):** https://drive.google.com/file/d/1CrkBovXmnNqFRTcZD5457Pvtk5Wy0lwZ/view?usp=sharing
- **Access:** verified 2026-12-11 — the page opens without sign-in and shows a Download button; no access request needed.
- **What is on Drive:** `deeplearningtopsoilk.rar` — a single RAR archive of the `E:\deeplearningtopsoilk` project folder. Size was not shown on the Drive page and no preview is available (file too large to preview), so the exact contents inside the archive have not been verified yet.

## What is in this folder

- `README.md` — this page: theory, method, results as reported in the paper, and honest limits.
- `figure_landcover_2016_2021.svg` — land-cover composition 2016–2021, plotted from Table 8 of the paper (real published data).

The large project archive (dataset, training data, trained model) stays on Google Drive, linked above, because it is too large for GitHub.

## How to use

1. Read the paper for the full method (Sections 2–3).
2. Download `deeplearningtopsoilk.rar` from Drive for the training data and trained model.
3. Run the classification on annual Sentinel-2 composites, 2016–2021, to reproduce the multitemporal maps.
4. Derive RAI and CR per permit from the year-to-year class transitions (Tables 3–5).

## Tools

Python · ArcGIS Pro · U-Net / ResNet-34 · Sentinel-2 · Sen2Cor · Google Earth Engine (for imagery access in related work) · PostGIS / QGIS (for permit-level spatial analysis in related work)

## Funding

This research was supported partially by the Ministry of Interior and Ministry of Science and Technology of Taiwan, under project no. 114PC050201A and MOST-111-2221-E-008-021-MY3.

## Citation

If you use this work, please cite the paper:

```
Prasetya, K.D.; Tsai, F. Deep Learning-Based Multitemporal Spatial Analytics for
Assessing Reclamation Compliance of Coal Mining Permits in Kalimantan with
Satellite Images. Remote Sens. 2025, 17, 3477.
https://doi.org/10.3390/rs17203477
```
