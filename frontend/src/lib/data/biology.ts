export interface BiologyTopic {
  id: string;
  order: string;
  category: 'Anatomy & Tissue' | 'Cellular Behaviour' | 'Diagnostic Modalities' | 'Clinical Pathways';
  title: string;
  simpleExplanation: string;
  technicalExplanation: string;
  keyTakeaway: string;
}

export interface ModalityComparisonRow {
  modality: string;
  physicalSignal: string;
  resolutionScale: string;
  primaryRole: string;
  establishesCancerAlone: string;
  relationToPlatform: string;
}

export interface GlossaryEntry {
  term: string;
  domain: 'Biology' | 'Pathology' | 'Machine Learning' | 'Mammography' | 'Methodology' | 'RAG';
  definition: string;
}

export interface TechnicalReference {
  id: string;
  category: 'Frontend & Visualization' | 'Machine Learning & Imaging' | 'Backend & Standards';
  title: string;
  organization: string;
  description: string;
  url: string;
}

export const BIOLOGY_TOPICS: BiologyTopic[] = [
  {
    id: 'breast-anatomy',
    order: '01',
    category: 'Anatomy & Tissue',
    title: 'Breast Anatomy',
    simpleExplanation:
      'The human breast consists of milk-producing glands (lobules), transport channels (ducts), supportive fibrous connective tissue (stroma), adipose (fat) tissue, blood vessels, and lymphatic vessels.',
    technicalExplanation:
      'Structurally arranged into roughly 15–20 lobes radiating toward the nipple-areola complex, the parenchyma sits embedded in fibro-adipose stroma bordered posteriorly by the pectoralis fascia. Lymphatic drainage predominantly reaches axillary lymph nodes, making regional node assessment central to staging.',
    keyTakeaway: 'Glandular density varies with age and hormonal state, directly influencing mammographic X-ray attenuation.',
  },
  {
    id: 'normal-tissue',
    order: '02',
    category: 'Anatomy & Tissue',
    title: 'Normal Breast Tissue',
    simpleExplanation:
      'Healthy breast tissue shows well-ordered layers of cells with consistent size, smooth oval nuclei, and intact structural boundaries.',
    technicalExplanation:
      'Terminal duct lobular units (TDLUs) are lined by an inner layer of luminal epithelial cells surrounded by a contractile outer myoepithelial layer and an unbroken basement membrane separating epithelium from surrounding stroma.',
    keyTakeaway: 'Regular nuclear size, low mitotic activity, and preserved basement membrane architecture serve as histological baselines.',
  },
  {
    id: 'ducts-and-lobules',
    order: '03',
    category: 'Anatomy & Tissue',
    title: 'Ducts and Lobules',
    simpleExplanation:
      'Lobules are small sac-like clusters that produce milk, while ducts are branching tubes carrying milk toward the nipple. Most breast cancers begin in the cells lining these structures.',
    technicalExplanation:
      'Ductal carcinoma originates within the lactiferous ductal epithelium (representing the majority of epithelial breast malignancies), whereas lobular carcinoma arises in the acinar epithelium of TDLUs and often exhibits loss of E-cadherin cell-adhesion protein.',
    keyTakeaway: 'Understanding ductal versus lobular origin clarifies architectural growth patterns observed on microscopy.',
  },
  {
    id: 'benign-vs-malignant',
    order: '04',
    category: 'Cellular Behaviour',
    title: 'Benign vs. Malignant Conditions',
    simpleExplanation:
      'Benign breast changes (such as simple cysts or fibroadenomas) grow slowly, stay contained, and do not spread to distant organs. Malignant tumours show uncontrolled growth and the potential to invade surrounding tissue.',
    technicalExplanation:
      'Benign proliferations retain cellular differentiation, uniform nuclear morphology, and basement membrane integrity. Malignant neoplasms demonstrate cytologic atypia (pleomorphism, hyperchromasia, irregular contours, elevated nuclear-to-cytoplasmic ratio) and genomic instability.',
    keyTakeaway: 'Nuclear contour irregularity and size variation directly motivate quantitative WDBC morphometry features.',
  },
  {
    id: 'normal-vs-malignant-cells',
    order: '05',
    category: 'Cellular Behaviour',
    title: 'Normal vs. Malignant Cells',
    simpleExplanation:
      'Normal cells divide only when needed, mature into specialized roles, and stop growing when damaged. Malignant cells ignore growth brakes, change shape and nuclear texture, and keep dividing abnormally.',
    technicalExplanation:
      'At the nuclear scale, malignant transformation alters chromatin clumping, increases nuclear area and perimeter relative to cytoplasm, and creates irregular concave nuclear contours—physical attributes measured numerically on cytology slides.',
    keyTakeaway: 'Loss of uniform size, smooth borders, and controlled mitosis differentiates atypical cells from normal epithelium.',
  },
  {
    id: 'major-categories',
    order: '06',
    category: 'Cellular Behaviour',
    title: 'Major Breast Cancer Categories',
    simpleExplanation:
      'Breast cancers are grouped both by where they start (ductal or lobular), whether they remain contained (in situ) or have invaded tissue, and by molecular receptor markers.',
    technicalExplanation:
      'Common histopathological categories include ductal carcinoma in situ (DCIS), lobular carcinoma in situ (LCIS), invasive ductal carcinoma (no special type), and invasive lobular carcinoma. Biomarker testing evaluates hormone receptors (ER/PR) and HER2 status to guide therapy selection.',
    keyTakeaway: 'Two breast cancers can share an anatomical site while differing markedly in microscopic subtype and clinical behaviour.',
  },
  {
    id: 'tumour-development',
    order: '07',
    category: 'Cellular Behaviour',
    title: 'Tumour Development (Carcinogenesis)',
    simpleExplanation:
      'Tumours develop gradually as genetic changes disrupt normal cellular checks that control growth, DNA repair, and programmed cell death.',
    technicalExplanation:
      'Multi-step epithelial progression may involve atypical hyperplasia followed by carcinoma in situ (proliferation confined inside the basement membrane, such as DCIS). Accumulation of driver alterations in oncogenes and tumour suppressor genes accelerates clonal expansion.',
    keyTakeaway: 'In situ lesions remain anatomically localized within the ductal-lobular unit until invasion occurs.',
  },
  {
    id: 'invasion-metastasis',
    order: '08',
    category: 'Cellular Behaviour',
    title: 'Invasion and Metastasis',
    simpleExplanation:
      'Invasion happens when malignant cells break through the duct or lobule wall into nearby tissue. Metastasis occurs if cells travel through lymphatic or blood vessels to form tumours in distant organs.',
    technicalExplanation:
      'Transition from in situ to invasive carcinoma requires proteolytic degradation of the basement membrane, loss of myoepithelial barrier integrity, and stromal remodeling. Metastatic dissemination follows lymphatic (e.g., axillary nodes) and hematogenous routes.',
    keyTakeaway: 'Distinguishing in situ from invasive disease depends on microscopic tissue architecture, not surface symptoms.',
  },
  {
    id: 'histopathology',
    order: '09',
    category: 'Diagnostic Modalities',
    title: 'Histopathological Examination',
    simpleExplanation:
      'A pathologist examines thinly sliced, stained tissue under a microscope to evaluate both individual cells and how those cells are organized in tissue.',
    technicalExplanation:
      'Standard hematoxylin and eosin (H&E) staining highlights nuclear chromatin (basophilic) and cytoplasm/collagen (eosinophilic), enabling architectural grading (tubule formation, nuclear pleomorphism, mitotic count). Immunohistochemistry (ER, PR, HER2) further characterizes receptor status.',
    keyTakeaway: 'Histopathology provides the reference standard for definitive diagnosis and tumour subtyping.',
  },
  {
    id: 'fna-cytology',
    order: '10',
    category: 'Diagnostic Modalities',
    title: 'Fine Needle Aspiration (FNA)',
    simpleExplanation:
      'FNA uses a very thin hollow needle to withdraw a small sample of fluid or individual cells from a breast mass for microscopic review.',
    technicalExplanation:
      'Aspirated cytology smears display isolated cells and small clusters, capturing nuclear morphology (radius, perimeter, concavity, texture) without preserving full stromal tissue architecture. Digitized FNA slides are the exact source of the WDBC numerical dataset.',
    keyTakeaway: 'Because FNA lacks full intact stromal architecture, core needle biopsy is often required when invasion must be ruled out.',
  },
  {
    id: 'mammography',
    order: '11',
    category: 'Diagnostic Modalities',
    title: 'Mammography',
    simpleExplanation:
      'Mammography uses low-dose X-rays to capture internal breast images, helping detect masses, calcifications, and tissue asymmetries before they can be felt.',
    technicalExplanation:
      'Full-field digital mammography (FFDM) typically acquires craniocaudal (CC) and mediolateral oblique (MLO) projection views per breast. Radiodense fibroglandular tissue appears bright while radiolucent fat appears dark, making high breast density a known sensitivity challenge.',
    keyTakeaway: 'Mammography is the primary future imaging modality targeted by our dual-task classification and localization lab.',
  },
  {
    id: 'ultrasound',
    order: '12',
    category: 'Diagnostic Modalities',
    title: 'Ultrasound',
    simpleExplanation:
      'Breast ultrasound uses high-frequency sound waves (without ionizing radiation) to examine tissue, making it especially effective for distinguishing fluid-filled cysts from solid masses.',
    technicalExplanation:
      'Real-time B-mode sonography evaluates lesion margins, echogenicity, posterior acoustic shadowing, and orientation. It serves as a targeted diagnostic complement to mammography and aids real-time needle guidance during biopsy procedures.',
    keyTakeaway: 'Ultrasound complements mammography well in dense breast tissue and interventional guidance.',
  },
  {
    id: 'biopsy',
    order: '13',
    category: 'Diagnostic Modalities',
    title: 'Core Needle & Tissue Biopsy',
    simpleExplanation:
      'A biopsy removes small cylinders or samples of actual breast tissue so pathologists can examine intact structure and confirm whether an abnormality is benign or malignant.',
    technicalExplanation:
      'Unlike FNA cytology, core needle biopsy (CNB) preserves basement membrane relationships, allowing confirmation of stromal invasion, histological grade, and biomarker receptor assays required for evidence-based clinical management.',
    keyTakeaway: 'Imaging identifies where to look; tissue biopsy establishes what the cells actually are.',
  },
  {
    id: 'screening-vs-diagnosis',
    order: '14',
    category: 'Clinical Pathways',
    title: 'Screening vs. Diagnostic Confirmation',
    simpleExplanation:
      'Screening checks asymptomatic people to find early changes worth investigating. Diagnostic evaluation investigates a specific finding or symptom and confirms the cause through targeted imaging and pathology.',
    technicalExplanation:
      'Population screening prioritizes high sensitivity to minimize missed malignancies, which naturally produces callbacks (false positives) resolved via diagnostic mammography, ultrasound, and biopsy. A visible change or symptom alone cannot independently confirm or exclude cancer.',
    keyTakeaway: 'No single symptom, screening image, or research model substitutes for clinical diagnostic confirmation.',
  },
];

export const MODALITY_COMPARISON: ModalityComparisonRow[] = [
  {
    modality: 'WDBC Numerical Table (FNA)',
    physicalSignal: 'Derived geometry of digitized cytology nuclei',
    resolutionScale: 'Single-cell nuclear contour metrics',
    primaryRole: 'Tabular ML benchmark in this platform',
    establishesCancerAlone: 'No (numerical research dataset)',
    relationToPlatform: 'Active offline 5-fold CV benchmarks',
  },
  {
    modality: 'Mammography (X-ray)',
    physicalSignal: 'Low-dose X-ray attenuation (CC / MLO views)',
    resolutionScale: 'Whole-breast macro projection',
    primaryRole: 'Population screening & diagnostic workup',
    establishesCancerAlone: 'No (flags suspicious findings)',
    relationToPlatform: 'Target of Mammography Lab (planned)',
  },
  {
    modality: 'Ultrasound',
    physicalSignal: 'High-frequency acoustic wave reflections',
    resolutionScale: 'Targeted mass cross-section',
    primaryRole: 'Cyst vs. solid mass & biopsy guidance',
    establishesCancerAlone: 'No (complementary imaging)',
    relationToPlatform: 'Educational context only',
  },
  {
    modality: 'Histopathology (H&E Biopsy)',
    physicalSignal: 'Visible-light stained thin tissue sections',
    resolutionScale: 'Cellular & stromal tissue architecture',
    primaryRole: 'Definitive diagnostic confirmation & grading',
    establishesCancerAlone: 'Reference clinical standard (pathologist)',
    relationToPlatform: 'Educational context & biological grounding',
  },
];

export const RESEARCH_GLOSSARY: GlossaryEntry[] = [
  {
    term: 'Basement membrane',
    domain: 'Biology',
    definition:
      'Thin extracellular matrix sheet separating epithelial cells lining ducts and lobules from underlying connective stroma. Crossing this barrier defines invasive carcinoma.',
  },
  {
    term: 'Benign',
    domain: 'Pathology',
    definition:
      'Non-cancerous growth or tissue change that stays localized, retains organized structure, and does not invade surrounding tissue or metastasize.',
  },
  {
    term: 'Carcinoma in situ',
    domain: 'Pathology',
    definition:
      'Abnormal malignant epithelial proliferation confined strictly inside the duct or lobule without crossing the basement membrane.',
  },
  {
    term: 'Cross-validation (k-fold stratified)',
    domain: 'Machine Learning',
    definition:
      'Resampling method that divides training data into k equal folds preserving class proportions so every fold validates once. Useful for tuning; not a substitute for a held-out test set.',
  },
  {
    term: 'Data leakage',
    domain: 'Machine Learning',
    definition:
      'Information from validation or test samples unintentionally influencing preprocessing (e.g., scaling means) or training, resulting in overly optimistic performance estimates.',
  },
  {
    term: 'Fine needle aspirate (FNA)',
    domain: 'Pathology',
    definition:
      'Minimally invasive sampling using a thin needle to collect cells from a mass. Digitized FNA nuclei measurements form the WDBC tabular dataset.',
  },
  {
    term: 'Grad-CAM',
    domain: 'Mammography',
    definition:
      'Gradient-weighted Class Activation Mapping: produces coarse spatial heatmaps highlighting image regions that strongly influenced a CNN prediction.',
  },
  {
    term: 'CC & MLO views',
    domain: 'Mammography',
    definition:
      'Craniocaudal (top-to-bottom) and mediolateral oblique (angled side) standard mammographic X-ray projections acquired per breast.',
  },
  {
    term: 'Malignant',
    domain: 'Pathology',
    definition:
      'Cancerous proliferation capable of invading neighboring tissue and potentially spreading via lymphatic or blood vessels.',
  },
  {
    term: 'Nuclear pleomorphism',
    domain: 'Biology',
    definition:
      'Variation in size, shape, and staining intensity among cell nuclei—an important microscopic marker related to WDBC concavity and texture metrics.',
  },
  {
    term: 'Precision',
    domain: 'Machine Learning',
    definition:
      'Among samples predicted as malignant (positive), the fraction that truly are malignant: TP / (TP + FP).',
  },
  {
    term: 'Probability calibration',
    domain: 'Methodology',
    definition:
      'Alignment between predicted class probabilities and true observed frequencies across risk bins (e.g., 80% predicted matches ~80% positive outcomes).',
  },
  {
    term: 'Recall (Sensitivity)',
    domain: 'Machine Learning',
    definition:
      'Among truly malignant samples, the fraction correctly detected: TP / (TP + FN). Crucial in cancer research evaluation because missed malignancies are false negatives.',
  },
  {
    term: 'Specificity',
    domain: 'Methodology',
    definition:
      'Among truly benign samples, the fraction correctly identified as benign: TN / (TN + FP). Tracks false-positive callback burden alongside sensitivity.',
  },
  {
    term: 'Retrieval-Augmented Generation (RAG)',
    domain: 'RAG',
    definition:
      'Architecture combining semantic search over curated authoritative documents with language generation so answers stay anchored to verifiable source passages.',
  },
  {
    term: 'ROC-AUC',
    domain: 'Machine Learning',
    definition:
      'Area under the Receiver Operating Characteristic curve across all classification thresholds. Measures ranking separation between benign and malignant classes.',
  },
  {
    term: 'SHAP',
    domain: 'Machine Learning',
    definition:
      'SHapley Additive exPlanations: game-theoretic framework quantifying each input feature’s contribution to individual and global model outputs.',
  },
  {
    term: 'Suspicious-region localization',
    domain: 'Mammography',
    definition:
      'Spatial computer-vision task identifying where potentially abnormal regions appear within a mammogram using bounding boxes, segmentation masks, or saliency maps.',
  },
  {
    term: 'WDBC',
    domain: 'Methodology',
    definition:
      'Wisconsin Diagnostic Breast Cancer dataset: 569 digitized FNA breast mass records with 30 numerical nuclear features (357 benign, 212 malignant). Not a mammography dataset.',
  },
];

export const TECHNICAL_REFERENCES: TechnicalReference[] = [
  {
    id: 'react',
    category: 'Frontend & Visualization',
    title: 'React Documentation',
    organization: 'Meta Open Source',
    description: 'Component architecture, hooks, and accessible interactive UI patterns.',
    url: 'https://react.dev/',
  },
  {
    id: 'tailwind',
    category: 'Frontend & Visualization',
    title: 'Tailwind CSS v4 Docs',
    organization: 'Tailwind Labs',
    description: 'Utility-first styling, design tokens, and dark-mode custom variants.',
    url: 'https://tailwindcss.com/docs',
  },
  {
    id: 'recharts',
    category: 'Frontend & Visualization',
    title: 'Recharts Documentation',
    organization: 'Recharts Group',
    description: 'Composable SVG charting primitives used for verified WDBC and CV figures.',
    url: 'https://recharts.org/en-US/',
  },
  {
    id: 'scikit-learn',
    category: 'Machine Learning & Imaging',
    title: 'scikit-learn User Guide',
    organization: 'scikit-learn',
    description: 'Reference for Logistic Regression, SVM, Random Forest, KNN, Decision Trees, and stratified k-fold CV.',
    url: 'https://scikit-learn.org/stable/user_guide.html',
  },
  {
    id: 'pytorch',
    category: 'Machine Learning & Imaging',
    title: 'PyTorch Documentation',
    organization: 'PyTorch Foundation',
    description: 'Planned deep-learning framework for future mammography classification and localization training.',
    url: 'https://pytorch.org/docs/stable/index.html',
  },
  {
    id: 'fastapi',
    category: 'Backend & Standards',
    title: 'FastAPI Documentation',
    organization: 'Tiangolo / FastAPI',
    description: 'Planned Python API gateway exposing typed ML, mammography, and RAG endpoints.',
    url: 'https://fastapi.tiangolo.com/',
  },
];
