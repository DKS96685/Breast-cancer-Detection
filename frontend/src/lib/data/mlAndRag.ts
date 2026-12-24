export interface EvaluatedModelDetail {
  id: string;
  name: string;
  family: string;
  mathematicalFoundation: string;
  computationalNotes: string;
  scalingSensitivity: string;
  strengthsOnWdbc: string;
  limitations: string;
  tuningCompleted: boolean;
}

export interface MammographyWorkflowStep {
  step: string;
  title: string;
  stageType: 'Input' | 'Validation' | 'Preprocessing' | 'Classification' | 'Localization' | 'Review' | 'Governance';
  description: string;
  futureComponent: string;
  statusNote: string;
}

export interface ExplainabilityMethod {
  id: string;
  title: string;
  targetModality: string;
  purpose: string;
  whatItShows: string;
  whatItDoesNotProve: string;
  prerequisite: string;
}

export interface RagPipelineStage {
  step: string;
  title: string;
  description: string;
  technicalArtifact: string;
}

/**
 * Strictly covers ONLY the five evaluated numerical WDBC models.
 * Do NOT add un-evaluated architectures (XGBoost, CNN, ResNet, ViT) here.
 */
export const EVALUATED_MODEL_DETAILS: EvaluatedModelDetail[] = [
  {
    id: 'logistic-regression',
    name: 'Logistic Regression',
    family: 'Linear probabilistic classifier',
    mathematicalFoundation:
      'Models the log-odds of malignancy as a linear combination of the 30 standardized nuclear features, optimized via L2-regularized cross-entropy loss with the lbfgs quasi-Newton solver.',
    computationalNotes:
      'Fast convex optimization with deterministic convergence on scaled tabular data. Outputs well-structured log-odds estimates suitable for downstream calibration inspection.',
    scalingSensitivity: 'High — requires fold-safe feature standardization so penalty parameter C acts uniformly across radius, area, and fractal dimension.',
    strengthsOnWdbc:
      'Achieved the highest baseline 5-fold CV ROC-AUC (0.9958) and accuracy (0.9736), suggesting strong near-linear separability in standardized nuclear feature space.',
    limitations:
      'Cannot represent complex non-linear feature interactions without explicit polynomial/basis expansion; susceptible to multicollinearity between radius, perimeter, and area.',
    tuningCompleted: true,
  },
  {
    id: 'svm-rbf',
    name: 'Support Vector Machine (RBF)',
    family: 'Kernel maximum-margin classifier',
    mathematicalFoundation:
      'Finds the separating hyperplane maximizing margin in an implicit infinite-dimensional space induced by the Radial Basis Function (Gaussian) kernel controlled by C and gamma.',
    computationalNotes:
      'Depends solely on support vectors near the decision boundary. Probability outputs require Platt scaling (calibrated logistic fit) because native outputs are signed distances.',
    scalingSensitivity: 'Very high — Euclidean distances inside the RBF kernel are dominated by large-scale area measurements unless standardized.',
    strengthsOnWdbc:
      'Strong non-linear boundary flexibility; tuning improved 5-fold CV ROC-AUC from 0.9949 baseline to 0.9953560 (C=10, gamma=0.01).',
    limitations:
      'Less directly interpretable than linear coefficients or shallow trees; kernel bandwidth tuning can overfit small datasets if not strictly cross-validated.',
    tuningCompleted: true,
  },
  {
    id: 'random-forest',
    name: 'Random Forest',
    family: 'Bagged decision tree ensemble',
    mathematicalFoundation:
      'Constructs an ensemble of decorrelated decision trees trained on bootstrapped sample subsets with random feature subsampling at each split (max_features=log2), aggregating votes.',
    computationalNotes:
      'Reduces variance relative to single decision trees while naturally modeling non-linear thresholds and feature interactions across nuclear measurements.',
    scalingSensitivity: 'Invariant to monotonic feature scaling, though keeping consistent preprocessing pipelines simplifies cross-model comparisons.',
    strengthsOnWdbc:
      'Solid baseline (0.9889 CV ROC-AUC), slightly improved after tuning to 0.9891641 (200 trees, max_depth=10).',
    limitations:
      'Impurity-based feature importances can bias toward correlated high-cardinality variables; less transparent individually than a single linear equation.',
    tuningCompleted: true,
  },
  {
    id: 'knn',
    name: 'K-Nearest Neighbours',
    family: 'Non-parametric instance-based classifier',
    mathematicalFoundation:
      'Classifies each sample according to the majority diagnosis among its k closest training observations in 30-dimensional feature space.',
    computationalNotes:
      'Zero explicit training phase; prediction cost scales with training set size and depends strongly on distance metric and neighborhood size k.',
    scalingSensitivity: 'Very high — unscaled area and perimeter values completely overwhelm small-magnitude metrics like smoothness and fractal dimension.',
    strengthsOnWdbc:
      'Achieved the highest baseline precision (0.9875) across the five models on training cross-validation.',
    limitations:
      'Lower malignant recall (0.9176) means more false negatives relative to linear and SVM baselines; sensitive to noisy boundary points and high-dimensional sparsity.',
    tuningCompleted: false,
  },
  {
    id: 'decision-tree',
    name: 'Decision Tree',
    family: 'Single recursive axis-aligned tree',
    mathematicalFoundation:
      'Recursively partitions feature space using axis-aligned threshold rules maximizing impurity reduction (Gini impurity or information gain).',
    computationalNotes:
      'Highly interpretable rule paths that serve as an instructive baseline demonstrating variance effects before ensembling or regularization.',
    scalingSensitivity: 'Invariant to monotonic feature scaling.',
    strengthsOnWdbc:
      'Transparent decision rules useful for illustrating which threshold cuts separate benign from malignant FNA observations.',
    limitations:
      'Lowest baseline performance across every reported metric (0.9231 accuracy, 0.9172 ROC-AUC), reflecting sensitivity to small perturbations in training folds.',
    tuningCompleted: false,
  },
];

export const MAMMOGRAPHY_WORKFLOW_STEPS: MammographyWorkflowStep[] = [
  {
    step: '01',
    title: 'Upload mammography image',
    stageType: 'Input',
    description: 'Accept supported medical imaging formats (e.g., anonymized DICOM or verified PNG/TIFF research exports) with client-side format checks.',
    futureComponent: 'Typed FastAPI multipart ingestion handler (POST /api/analyze-image)',
    statusNote: 'Upload processing is disabled in this frontend build.',
  },
  {
    step: '02',
    title: 'Validate image integrity',
    stageType: 'Validation',
    description: 'Verify file dimensions, bit depth, grayscale channel consistency, and view eligibility (CC/MLO mammogram vs. unsupported non-mammogram images).',
    futureComponent: 'Python imaging validation service before tensor conversion',
    statusNote: 'Planned safeguard to reject out-of-domain photos.',
  },
  {
    step: '03',
    title: 'Preprocess image',
    stageType: 'Preprocessing',
    description: 'Apply reproducible intensity normalization, breast-region cropping, aspect-preserving resizing, and standardized windowing identical to training transforms.',
    futureComponent: 'PyTorch / torchvision deterministic inference transform pipeline',
    statusNote: 'Not connected — no model preprocessing config frozen yet.',
  },
  {
    step: '04',
    title: 'Run classification model',
    stageType: 'Classification',
    description: 'Pass normalized image tensor through a trained deep-learning backbone to produce dataset-supported class scores alongside uncertainty metadata.',
    futureComponent: 'PyTorch classification weights (future research training stage)',
    statusNote: 'No mammography model has been trained or evaluated yet.',
  },
  {
    step: '05',
    title: 'Investigate suspicious-region localization',
    stageType: 'Localization',
    description: 'Run object detection, segmentation, or saliency localization to highlight regions of potential interest using bounding boxes, masks, or heatmaps.',
    futureComponent: 'Dedicated PyTorch localization head / Grad-CAM attribution layer',
    statusNote: 'Zero invented bounding boxes or fake heatmaps are shown.',
  },
  {
    step: '06',
    title: 'Compare original & explanation',
    stageType: 'Review',
    description: 'Provide synchronized side-by-side inspection comparing the unaltered original mammogram against localization overlays and calibrated uncertainty bounds.',
    futureComponent: 'Interactive viewport overlay & opacity toggle',
    statusNote: 'Layout architected here; awaits real localization arrays.',
  },
  {
    step: '07',
    title: 'Communicate model limitations',
    stageType: 'Governance',
    description: 'Present dataset scope boundaries, false-negative risks, breast-density limitations, and an explicit reminder that research outputs are never clinical diagnoses.',
    futureComponent: 'Integrated model card & reliability metadata panel',
    statusNote: 'Policy enforced across the platform today.',
  },
];

export const EXPLAINABILITY_METHODS: ExplainabilityMethod[] = [
  {
    id: 'shap',
    title: 'SHAP (Numerical WDBC Models)',
    targetModality: 'Tabular FNA models (Logistic Regression, Random Forest, SVM)',
    purpose: 'Decompose individual and global predictions into additive contributions across the 30 nuclear morphometry features.',
    whatItShows: 'Which specific measurements (such as concave points worst or radius mean) shifted a model score toward benign or malignant relative to the training baseline.',
    whatItDoesNotProve: 'Does not prove causal biological mechanisms or verify that a prediction is clinically correct—only explains how the fitted model behaved.',
    prerequisite: 'Requires serialized scikit-learn estimators and a documented background reference matrix.',
  },
  {
    id: 'grad-cam',
    title: 'Grad-CAM & Localization Maps',
    targetModality: 'Future PyTorch mammography models',
    purpose: 'Generate spatial activation heatmaps indicating which regions of a mammogram contributed most strongly to a classification output.',
    whatItShows: 'Whether a vision network attended to plausible tissue regions rather than image artifacts, scanner markers, or empty borders.',
    whatItDoesNotProve: 'Coarse activation heatmaps are not exact tumour segmentations or diagnostic biopsy boundaries.',
    prerequisite: 'Requires trained convolutional/vision backbone weights and real held-out mammography test scans.',
  },
  {
    id: 'calibration',
    title: 'Probability Calibration',
    targetModality: 'Both numerical ML & future imaging models',
    purpose: 'Verify whether predicted probabilities match empirical frequencies (e.g., among cases assigned 0.80, roughly 80% truly belong to that class).',
    whatItShows: 'Reliability curve alignment, Brier score, and overconfidence or underconfidence across risk bins.',
    whatItDoesNotProve: 'Good average calibration on one dataset does not guarantee calibration on hospitals using different scanners or demographics.',
    prerequisite: 'Requires real held-out prediction probability arrays and ground-truth labels.',
  },
  {
    id: 'uncertainty',
    title: 'Uncertainty & Model Disagreement',
    targetModality: 'Ensemble & single-model prediction workflows',
    purpose: 'Surface cases where models disagree substantially, inputs fall outside training distributions, or confidence lies near decision thresholds.',
    whatItShows: 'Where automated outputs deserve heightened scrutiny or explicit abstention rather than confident labeling.',
    whatItDoesNotProve: 'Low epistemic uncertainty does not guarantee correctness when systematic dataset bias exists.',
    prerequisite: 'Requires multi-model inference arrays or Bayesian/ensemble uncertainty estimation.',
  },
  {
    id: 'error-tradeoffs',
    title: 'False Positives, False Negatives & Recall',
    targetModality: 'All research evaluation pipelines',
    purpose: 'Evaluate asymmetric error consequences: false positives cause unnecessary follow-up anxiety, while false negatives risk delaying malignant detection.',
    whatItShows: 'Why malignant recall (sensitivity) and precision-recall trade-offs must be analyzed alongside overall accuracy and ROC-AUC.',
    whatItDoesNotProve: 'High cross-validation recall on a small dataset (569 FNA samples) does not equate to clinical screening sensitivity.',
    prerequisite: 'Requires locked held-out test-set confusion matrices and threshold sensitivity analysis.',
  },
];

export const RAG_PIPELINE_STAGES: RagPipelineStage[] = [
  { step: '01', title: 'Document ingestion', description: 'Collect authoritative medical educational texts and clinical guidelines (WHO, NCI, NCBI).', technicalArtifact: 'Verified source registry with publication dates' },
  { step: '02', title: 'Document parsing', description: 'Extract clean structural text while preserving section headings, tables, and bibliographic identifiers.', technicalArtifact: 'Structured JSON / Markdown document records' },
  { step: '03', title: 'Semantic chunking', description: 'Split documents into overlapping context-preserving passages aligned to clinical paragraphs.', technicalArtifact: 'Chunk records with parent document IDs' },
  { step: '04', title: 'Embedding generation', description: 'Map each text chunk into dense semantic vectors capturing biomedical terminology.', technicalArtifact: 'Fixed-dimension embedding vectors' },
  { step: '05', title: 'Vector database storage', description: 'Index embeddings alongside source metadata (title, organization, URL, section) for filtering.', technicalArtifact: 'Indexed vector collection (planned backend)' },
  { step: '06', title: 'Semantic retrieval', description: 'Embed incoming user question and retrieve top-ranked relevant evidence passages.', technicalArtifact: 'Ranked passage set with similarity scores' },
  { step: '07', title: 'Context construction', description: 'Assemble retrieved passages into a bounded prompt clearly tagged with source IDs.', technicalArtifact: 'Grounded prompt context window' },
  { step: '08', title: 'LLM response generation', description: 'Generate accessible explanations anchored strictly to the provided passages.', technicalArtifact: 'Draft answer constrained to evidence' },
  { step: '09', title: 'Source citation', description: 'Link specific explanatory statements directly to retrieved source names and references.', technicalArtifact: 'Inline clickable citations & excerpt list' },
  { step: '10', title: 'Evidence verification', description: 'Separate retrieved facts from general background and abstain honestly when evidence is insufficient.', technicalArtifact: 'Verification notice & abstention guard' },
];
