# AROGYA — Breast Cancer Intelligence & Research Platform

AROGYA is a research and educational platform for exploring the Wisconsin Diagnostic Breast Cancer (WDBC) dataset, a verified tabular machine-learning model, and model explanations. It combines a React research interface with a FastAPI service for predictions and on-demand SHAP explanations.

> **Research and medical disclaimer:** AROGYA is a research and educational prototype. Predictions are statistical estimates from the UCI Wisconsin Diagnostic Breast Cancer dataset and are not a medical diagnosis or clinical recommendation. Results must not replace professional medical assessment.

## Project overview

The project demonstrates an end-to-end tabular ML workflow: documented dataset and model information, a strict API contract for all 30 WDBC features, a trained stacking classifier, and SHAP values computed when a user requests an explanation. The repository also contains research and educational frontend sections.

The prediction model uses numerical measurements derived from fine-needle aspirate (FNA) cell-nucleus samples. It does not analyze mammography images, and cancer risk is not determined by tumour size alone.

### Objectives

- Keep the dataset, trained artifacts, API schema, predictions, and explanations traceable to the research files in this repository.
- Demonstrate a complete numerical WDBC inference flow with strict validation and on-demand explainability.
- Keep numerical prediction separate from the mammography preview and clearly communicate what is not implemented.
- Present research results with their holdout context and limitations rather than as clinical claims.

## Implemented features

- A React 19 and TypeScript research interface with workspace, dataset, model research, methodology, biology, explainability, resources, and developer sections.
- A 30-feature numerical analysis form connected to the FastAPI prediction endpoint. The form groups ten nucleus measurements into mean, standard error, and worst values.
- Strict backend validation for missing, unexpected, non-numeric, non-finite, and negative inputs, plus range warnings for values outside the training-data bounds.
- A verified scikit-learn StackingClassifier with model metadata and startup integrity checks.
- An on-demand SHAP KernelExplainer endpoint and a frontend view of actual returned contributions.
- Research holdout parity artifacts and backend API tests.
- A separate mammography viewer and workflow preview. Image intelligence is **Coming Soon / Not Yet Implemented**: no mammography model or image prediction API is connected.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4, Recharts, Lucide React |
| API | Python, FastAPI, Pydantic v2, Uvicorn |
| ML and explainability | scikit-learn 1.10.0, SHAP, NumPy, pandas, SciPy, joblib |
| Data and artifacts | UCI WDBC dataset, serialized stacking model, SHAP background sample, model metadata and parity report |

The recorded backend environment uses Python 3.13.17. Backend dependencies are declared in backend/requirements.txt.

## Architecture

1. The browser loads the Vite frontend on port 3000.
2. The numerical form sends a JSON object containing all 30 named features to the FastAPI API.
3. In local development, Vite proxies requests under /api to http://127.0.0.1:8001.
4. FastAPI validates the request, uses the verified model artifact, and returns the model prediction and probabilities. Ordinary prediction does not compute SHAP.
5. When an explanation is requested, FastAPI computes SHAP values for the malignant class and returns the base value, reconstructed prediction, contributions, and top features.

The frontend API client is in frontend/src/lib/arogyaApi.ts. Backend request and response schemas are in backend/schemas.py; endpoint implementation is in backend/main.py.

## Dataset and model methodology

The model metadata identifies the dataset as the Wisconsin Diagnostic Breast Cancer dataset from the UCI Machine Learning Repository (dataset 17). It contains 569 records: 357 benign and 212 malignant. The source target labels map to B = 0 (Benign) and M = 1 (Malignant).

Each record contains 30 numerical features: ten nucleus measurements—radius, texture, perimeter, area, smoothness, compactness, concavity, concave points, symmetry, and fractal dimension—represented as mean, standard error, and worst values. These are measurements from digitized FNA cell nuclei, not mammography pixels.

The saved model is a scikit-learn StackingClassifier. Its base estimators are scaled logistic regression, scaled RBF SVM, and scaled random forest pipelines; a logistic regression estimator combines their outputs. The metadata records a stratified 80/20 split with random state 42 (455 training rows and 114 holdout rows), five-fold stacking, and a prediction threshold of 0.5. The serialized model and metadata are checked when the backend starts.

### Research holdout results

The following are results on the recorded 114-row research holdout set. They are not clinical validation results and should not be interpreted as expected performance in a clinical population.

| Metric | Holdout result |
| --- | ---: |
| Accuracy | 0.9825 |
| Precision | 1.0000 |
| Recall / sensitivity | 0.9524 |
| Specificity | 1.0000 |
| F1 score | 0.9756 |
| ROC AUC | 0.9964 |
| Brier score | 0.01516 |

At the 0.5 threshold, the confusion matrix is [[72, 0], [2, 40]] in benign/malignant class order: 72 true negatives, 0 false positives, 2 false negatives, and 40 true positives. The two false negatives are important context for interpreting the summary metrics. Values are recorded in backend/artifacts/parity_report.json and backend/artifacts/model_metadata.json.

## Explainability

POST /api/explain runs SHAP KernelExplainer on request for target class 1 (Malignant). The response includes the base value, the prediction reconstructed from the SHAP contributions, the model's malignant probability, additivity error, and feature contributions. The UI displays the returned feature names and values; it does not substitute fabricated importance scores. SHAP is not run as part of POST /api/predict.

## Windows PowerShell local development

Prerequisites: Python 3.13, Node.js with Bun installed, and Git. Run commands from the repository root.

### 1. Set up and run the backend

    Set-Location C:\Users\ASUS\Documents\BreastcancerDetection
    py -3.13 -m venv .venv
    .\.venv\Scripts\Activate.ps1
    python -m pip install --upgrade pip
    python -m pip install -r backend\requirements.txt
    pytest backend\test_api.py -v
    python -m uvicorn backend.main:app --host 127.0.0.1 --port 8001

The backend README currently shows port 8000 in its standalone example; the Stage 3 frontend's Vite proxy targets port 8001. Use port 8001 when running the integrated local application.

### 2. Set up and run the frontend

Open a second PowerShell terminal from the repository root:

    Set-Location C:\Users\ASUS\Documents\BreastcancerDetection\frontend
    bun install --frozen-lockfile
    bun run dev

Open http://localhost:3000. The numerical prediction flow requires the backend to be running on port 8001.

To create a production frontend build locally, run bun run build from the frontend directory. The generated dist directory is build output and is not source-controlled.

## Backend API

All routes are under /api. The prediction and explanation endpoints require a features object containing exactly the 30 fields listed in backend/schemas.py. The API rejects missing or extra values and invalid numeric inputs. A value outside the observed training range produces a warning while still returning a prediction.

| Method and path | Purpose |
| --- | --- |
| GET /api/health | Reports service and artifact readiness, feature count, threshold, and runtime versions. |
| GET /api/model/metadata | Returns the verified model metadata. |
| POST /api/predict | Returns predicted class and label, benign and malignant probabilities, threshold, warnings, and disclaimer. Does not compute SHAP. |
| POST /api/explain | Returns prediction fields plus on-demand SHAP output for the malignant class. |

Class mapping is 0 = Benign and 1 = Malignant. The malignant class is selected when its returned probability is greater than or equal to the 0.5 threshold.

Example prediction request using a row from the stored holdout parity sample. This is an example for API verification, not a recommendation for clinical use:

    curl.exe -X POST http://127.0.0.1:8001/api/predict `
      -H "Content-Type: application/json" `
      -d '{"features":{"radius1":11.41,"texture1":10.82,"perimeter1":73.34,"area1":403.3,"smoothness1":0.09373,"compactness1":0.06685,"concavity1":0.03512,"concave_points1":0.02623,"symmetry1":0.1667,"fractal_dimension1":0.06113,"radius2":0.1408,"texture2":0.4607,"perimeter2":1.103,"area2":10.5,"smoothness2":0.00604,"compactness2":0.01529,"concavity2":0.01514,"concave_points2":0.00646,"symmetry2":0.01344,"fractal_dimension2":0.002206,"radius3":12.82,"texture3":15.97,"perimeter3":83.74,"area3":510.5,"smoothness3":0.1548,"compactness3":0.239,"concavity3":0.2102,"concave_points3":0.08958,"symmetry3":0.3016,"fractal_dimension3":0.08523}}'

For an explanation, use the same complete request body and change the path to /api/explain. The backend may take longer because SHAP is computed on demand.

## Frontend routes

| Route | Current purpose |
| --- | --- |
| / | Public landing page and introduction. |
| /overview | Workspace overview and navigation into platform modules. |
| /workspace | Analysis workspace and pathway selection. |
| /numerical-analysis | 30-feature WDBC form connected to real backend predictions. |
| /image-intelligence | Mammography viewer and workflow preview only; image inference is coming soon and not implemented. |
| /research | Model research and performance information shown in the frontend. |
| /dataset | WDBC schema and dataset information. |
| /explainability | SHAP explanation view for numerical model results. |
| /methodology | Research methodology content. |
| /biology | Breast anatomy and biology learning content. |
| /rag | Research assistant interface. The current FastAPI backend does not expose a RAG endpoint. |
| /resources | Research resources and references. |
| /developer | Developer and platform information. |

The route switch is implemented in frontend/src/app/routes.tsx. The image viewer remains independent of the WDBC numerical API; images are not sent to the tabular model.

## Repository structure

    .
    ├── 01_dataset_collection.ipynb       # Original research notebook
    ├── wdbc.data                         # WDBC data file
    ├── wdbc.names                        # WDBC dataset description
    ├── backend/
    │   ├── main.py                       # FastAPI endpoints and model service
    │   ├── schemas.py                    # Strict request and response schemas
    │   ├── test_api.py                   # Backend API tests
    │   ├── requirements.txt              # Backend dependencies
    │   └── artifacts/                    # Model, SHAP background, and metadata
    └── frontend/
        ├── package.json                  # Frontend scripts and dependencies
        ├── vite.config.ts                # Port 3000 and local /api proxy
        └── src/                          # Routes, components, API client, and data

The backup notebook and Stage 1 backup archive are not required for running the application.

## Deployment

The repository does not contain a deployed application configuration. Deployment requires a Vercel frontend project and a separately hosted Python ASGI backend.

### Frontend on Vercel

1. Import this repository into Vercel and set the project root directory to frontend.
2. Use the Vite framework preset, build command bun run build, and output directory dist.
3. The Vite proxy in frontend/vite.config.ts is for local development only. Production requests still use the relative /api paths, so configure a Vercel external rewrite to the public backend origin. Vercel documents external rewrites in its [rewrites documentation](https://vercel.com/docs/routing/rewrites).

Example Vercel configuration to place in the frontend project root after replacing the destination with the real backend URL:

    {
      "$schema": "https://openapi.vercel.sh/vercel.json",
      "rewrites": [
        {
          "source": "/api/:path*",
          "destination": "https://YOUR-BACKEND-HOST.example/api/:path*"
        }
      ]
    }

No Vercel configuration file is currently included in this repository. Do not use the example hostname as a real deployment target.

### Backend on a separate Python host

Choose a host that supports the required Python runtime and a long-running ASGI service. Build from the repository root so backend/main.py and backend/artifacts remain available together. Install backend/requirements.txt and start the application with the host's assigned port, for example:

    python -m uvicorn backend.main:app --host 0.0.0.0 --port $PORT

Confirm GET /api/health succeeds on the public backend URL, then set that URL as the destination of the Vercel /api rewrite and redeploy the frontend. The current backend CORS allowlist contains only localhost:3000 and 127.0.0.1:3000; if the frontend calls the backend directly from a browser instead of using a same-origin rewrite, the deployed frontend origin must also be allowed by the backend.

## Limitations and ethical considerations

- WDBC is a small, historical dataset. The reported metrics describe one saved research holdout split, not independent external or prospective clinical validation.
- The model accepts numerical WDBC features only. It does not analyze mammograms, radiology images, histopathology images, or raw FNA images.
- The model's output is a statistical estimate from this dataset and model. It is not diagnostic certainty, and it must not guide screening, diagnosis, treatment, or care decisions.
- SHAP describes how model outputs are attributed across input features; it does not establish biological causation or clinical validity.
- Image intelligence and a connected medical RAG service are not implemented by the current FastAPI backend.
- Protect any patient or research data used with the platform. Do not submit identifiable or sensitive health information to this research prototype.

## Developer and repository

Repository: [DKS96685/Breast-cancer-Detection](https://github.com/DKS96685/Breast-cancer-Detection)

This repository contains the AROGYA research notebook, WDBC files, Stage 2 FastAPI backend and artifacts, and Stage 3 React frontend. The notebook and trained model artifacts are part of the research record; this README does not change their behavior or results.
