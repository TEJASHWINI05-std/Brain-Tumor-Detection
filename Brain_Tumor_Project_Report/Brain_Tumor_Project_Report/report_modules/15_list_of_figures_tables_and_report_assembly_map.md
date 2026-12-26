# MODULE 15 — LIST OF FIGURES, LIST OF TABLES, AND REPORT ASSEMBLY MAP

## 15.1 List of Figures

Numbering is left as `X.X` for you to finalize once modules are assembled into your
university's chapter order; the "Source" column tells you exactly which file to use.

| # | Figure Title | Source File | Suggested Chapter |
|---|---|---|---|
| — | Representative MRI Images from the Dataset | `Dataset Samples/Tr-gl_102.jpg`, `Tr-aug-me_15.jpg`, `Tr-no_1020.jpg`, `Tr-pi_1023.jpg` | Dataset (Module 03) |
| — | Overall Proposed System Architecture | `diagrams/d1_overall_architecture.svg` | System Design (Module 06) / Proposed System (Module 04) |
| — | End-to-End System Workflow | `diagrams/d2_end_to_end_workflow.svg` | System Design (Module 06) / Proposed System (Module 04) |
| — | Training and Validation Pipeline | `diagrams/d3_training_pipeline.svg` | Training Methodology (Module 10) |
| — | DenseNet201-Based Classification Architecture | `diagrams/d4_densenet_architecture.svg` | Model Architecture (Module 09) |
| — | Flask Application Architecture | `diagrams/d5_flask_architecture.svg` | Web Application (Module 11) |
| — | Database ER Diagram | `diagrams/d6_er_diagram.svg` | Database Design (Module 08) |
| — | DFD Level 0 (Context Diagram) | `diagrams/d7_dfd0_context.svg` | DFDs (Module 07) |
| — | DFD Level 1 | `diagrams/d8_dfd1_level1.svg` | DFDs (Module 07) |
| — | Detailed MRI Classification / Inference Data Flow (DFD 2) | `diagrams/d9_dfd2_inference.svg` | DFDs (Module 07) / Web Application (Module 11) |
| — | Report Generation and Database Data Flow (DFD 3) | `diagrams/d10_dfd3_report_gen.svg` | DFDs (Module 07) / Web Application (Module 11) |
| — | Patient / Scan / Report Data Flow (DFD 4) | `diagrams/d11_dfd4_patient_scan_report.svg` | DFDs (Module 07) / Database Design (Module 08) |
| — | Model-to-Web Integration Workflow | `diagrams/d12_model_web_integration.svg` | Web Application (Module 11) |
| — | Phase 1 Training Accuracy | `brain_tumor_plots/phase1_accuracy.png` | Training Results (Module 10) |
| — | Phase 1 Training and Validation Loss | `brain_tumor_plots/phase1_loss.png` | Training Results (Module 10) |
| — | Phase 2 Training Accuracy | `brain_tumor_plots/phase2_accuracy.png` | Training Results (Module 10) |
| — | Phase 2 Training and Validation Loss | `brain_tumor_plots/phase2_loss.png` | Training Results (Module 10) |
| — | Overall (Combined) Training and Validation Accuracy | `brain_tumor_plots/combined_accuracy.png` | Training Results (Module 10) |
| — | Overall (Combined) Training and Validation Loss | `brain_tumor_plots/combined_loss.png` | Training Results (Module 10) |
| — | Final Test Confusion Matrix | `brain_tumor_plots/confusion_matrix.png` | Experimental Results (Module 12) |
| — | Normalized Confusion Matrix | `brain_tumor_plots/normalized_confusion_matrix.png` | Experimental Results (Module 12) |
| — | Website Home Page | `Website Screenshots/Screenshot 2026-09-14 195617.png` | Web Application (Module 11) |
| — | MRI Detector Interface | `Website Screenshots/Screenshot 2026-09-14 195721.png` | Web Application (Module 11) |
| — | Prediction Result Interface | `Website Screenshots/Screenshot 2026-09-14 195740.png` | Web Application (Module 11) |
| — | Model Analysis Interface | `Website Screenshots/Screenshot 2026-09-14 195917.png` / `195959.png` | Web Application (Module 11) |
| — | Reports History Interface | `Website Screenshots/Screenshot 2026-09-14 200021.png` / `200031.png` | Web Application (Module 11) |
| — | Individual Report View | `Website Screenshots/Screenshot 2026-09-14 200745.png` / `200825.png` | Web Application (Module 11) |

*(Screenshot-to-page assignments are suggested based on filename ordering; confirm
visually before final insertion.)*

## 15.2 List of Tables

| # | Table Title | Location |
|---|---|---|
| — | Dataset Class Distribution | Module 03, §3.2–3.3 |
| — | Dataset Split Summary | Module 03, §3.3 |
| — | Software Requirements (Training vs. Deployment) | Module 05, §5.1–5.3 |
| — | Hardware Requirements | Module 05, §5.4 |
| — | Model Architecture Summary | Module 09, §9.7 / Appendix B |
| — | Phase 1 Training Configuration and Result | Module 10, §10.1 |
| — | Phase 2 Training Configuration and Result | Module 10, §10.2 |
| — | Training / Validation / Test Accuracy Distinction | Module 10, §10.3 |
| — | Final Test Performance (Overall) | Module 12, §12.2 |
| — | Confusion Matrix | Module 12, §12.3 |
| — | Per-Class Precision / Recall / F1 | Module 12, §12.4 |
| — | Model Conversion Experiment — Comparative Results | Module 12, §12.7.3 |
| — | Five Key Percentages — Disambiguation Table | Module 12, §12.8 |
| — | Database Tables (Schema) | Module 08, §8.2 |
| — | Database Relationships | Module 08, §8.3 |
| — | Flask Routes | Module 11, §11.5 |
| — | Related Work Comparison Table | Module 02, §2.7 |
| — | Limitations Summary | Module 13, §13.1 |
| — | Challenges Summary | Module 13, §13.2 |
| — | Future Scope Summary | Module 13, §13.6 |

## 15.3 Report Assembly Map

### 15.3.1 Recommended Module Order for a Full (~30-page) Report

| Order | Module File | Typical University Chapter Equivalent |
|---|---|---|
| 1 | `00_front_matter_and_abstract.md` | Front matter, Certificate, Declaration, Acknowledgement, Abstract |
| 2 | `01_introduction.md` | Chapter 1 — Introduction |
| 3 | `02_literature_survey.md` | Chapter 2 — Literature Survey |
| 4 | `03_dataset.md` | Chapter 3 — Dataset |
| 5 | `04_system_analysis_and_proposed_system.md` | Chapter 4 — System Analysis / Existing & Proposed System |
| 6 | `05_tools_and_technologies.md` | Chapter 5 — Requirements / Tools and Technologies |
| 7 | `06_system_design_and_architecture.md` | Chapter 6 — System Design |
| 8 | `07_dfds.md` | Chapter 7 — Data Flow Diagrams |
| 9 | `08_er_diagram_and_database_design.md` | Chapter 8 — Database Design |
| 10 | `09_model_architecture.md` | Chapter 9 — Model Architecture |
| 11 | `10_training_methodology_and_results.md` | Chapter 10 — Training Methodology and Results |
| 12 | `11_implementation_and_web_application.md` | Chapter 11 — Implementation and Web Application (incl. Algorithms/Pseudocode) |
| 13 | `12_experimental_results_and_discussion.md` | Chapter 12 — Experimental Results, Model Selection, and Discussion |
| 14 | `13_limitations_challenges_future_scope.md` | Chapter 13 — Limitations, Challenges, Reproducibility, Security, Future Scope |
| 15 | `14_conclusion_references_appendices.md` | Chapter 14 — Conclusion, References, Appendices |
| 16 | `15_list_of_figures_tables_and_report_assembly_map.md` | Front-matter Lists (move List of Figures/Tables to front matter in final assembly; keep the Assembly Map as your own working document, not part of the submitted report) |

### 15.3.2 Sections That Can Be Omitted for a Shorter-Format Report

If your university requires a shorter report, the following can be trimmed or merged
first, in order of "safest to cut":

1. Module 02, Sections 2.3–2.5 (ensemble/explainability/deployment-oriented related
   work) can be condensed to 1–2 paragraphs if a full literature survey is not
   required.
2. Module 05's environment separation tables (5.1 vs. 5.2) can be merged into a
   single combined requirements table.
3. Module 13's Security/Privacy subsection (13.4) can be shortened to a few bullet
   points if your format doesn't require a dedicated security discussion.
4. Appendices (Module 14, Section 14.3) can be reduced to only Appendix B, D, and E
   (architecture, schema, routes) if a shorter appendix set is preferred.
5. The DFD chapter (Module 07) can be reduced to DFD 0 and DFD 1 only, omitting the
   more detailed DFD 2–4 decompositions, if your format expects only high-level DFDs.

**Do not omit:** Module 12 (Experimental Results) in full, Module 09 (Model
Architecture), Module 03 (Dataset), and the responsible-terminology framing in Module
01, Section 1.11 — these carry the report's core, non-negotiable factual content and
its ethical framing.

### 15.3.3 Where Diagrams Should Be Inserted

All twelve standalone diagrams (`/diagrams/*.svg`) are cross-referenced to specific
report locations in Module 06 (architecture diagrams) and Module 07 (DFDs); use those
two modules as the authoritative placement guide rather than re-deriving placement
from this table alone.

### 15.3.4 Where Screenshots, Training Plots, and the Confusion Matrix Should Be Inserted

- **Training plots** (`brain_tumor_plots/*.png`) → Module 10 (Training Methodology
  and Results), immediately following the phase whose result they illustrate.
- **Confusion matrix images** (`confusion_matrix.png`,
  `normalized_confusion_matrix.png`) → Module 12, Section 12.2–12.3, immediately
  after the confusion-matrix table.
- **Dataset sample images** (`Dataset Samples/*.jpg`) → Module 03, Section 3.10.
- **Website screenshots** (`Website Screenshots/*.png`) → Module 11, Section 11.10,
  matched to the corresponding page/route described in that section.

### 15.3.5 Optional Sections

The following are explicitly optional and may be included or omitted at your
discretion without weakening the report's core technical content: List of
Abbreviations (Module 00), the "Engineering Rationale vs. Implementation Fact" table
in Module 09 (useful for evaluator transparency but not required), and Appendix G/H
(additional screenshots/results) in Module 14.
