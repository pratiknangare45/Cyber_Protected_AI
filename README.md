# CyberProtected AI



An AI-powered cybersecurity platform designed to detect and analyze digital threats using machine learning and natural language processing.



## Features



- Phishing URL detection using XGBoost.

- Spam email detection using DistilBERT.

- Gmail integration using Google OAuth.

- Secure storage of Gmail refresh tokens.

- React-based frontend.

- Django REST API backend.



## Technology Stack



### Frontend

- React 19

- Vite 8

- Tailwind CSS 4

- React Router

- Framer Motion



### Backend

- Python 3.13

- Django

- Django REST Framework

- PostgreSQL

- PyTorch

- Transformers

- XGBoost



### Integrations

- Google OAuth

- Gmail API



## Project Structure



```text
Cyber_Protected_AI/
|-- backend/
|   |-- cyberprotected-backend/
|       |-- config/
|       |-- detection/
|       |   |-- ml/
|       |-- gmail_api/
|       |-- models/
|       |-- manage.py
|       |-- requirements.txt
|       |-- .env.example
|-- frontend/
|   |-- public/
|   |-- src/
|   |-- package.json
|   |-- package-lock.json
|-- .gitignore
|-- README.md

```



## Prerequisites



Install the following before setting up the project:



- Git

- Python 3.13

- Node.js 24 or compatible version

- PostgreSQL

- Google Cloud project (only if using Gmail integration)



## 1. Clone the Repository



```bash

git clone https://github.com/pratiknangare45/Cyber_Protected_AI.git

cd Cyber_Protected_AI

```



## 2. Backend Setup



Open a terminal in the backend directory:



```bash

cd backend/cyberprotected-backend

```



Create a virtual environment:



```bash

py -3.13 -m venv .venv

```



Activate it on Windows PowerShell:



```powershell

.\.venv\Scripts\Activate.ps1

```



Upgrade pip:



```bash

python -m pip install --upgrade pip

```



Install backend dependencies:



```bash

python -m pip install --extra-index-url https://download.pytorch.org/whl/cpu -r requirements.txt

```



## 3. Environment Configuration



Create your local environment file:



```powershell

Copy-Item .env.example .env

```



Open `.env` and configure your own credentials.



Required variables:



| Variable | Description |

|---|---|

| DB_NAME | PostgreSQL database name |

| DB_USER | PostgreSQL username |

| DB_PASSWORD | PostgreSQL password |

| DB_HOST | PostgreSQL host |

| DB_PORT | PostgreSQL port |

| FRONTEND_URL | Frontend URL |

| GOOGLE_GMAIL_REDIRECT_URI | Gmail OAuth callback URL |

| GOOGLE_CLIENT_ID | Google OAuth client ID |

| GOOGLE_CLIENT_SECRET | Google OAuth client secret |

| JWT_SECRET | JWT signing secret |

| GMAIL_TOKEN_ENCRYPTION_KEY | Gmail token encryption key |



Generate your own JWT secret:



```powershell

python -c "import secrets; print(secrets.token_urlsafe(48))"

```



Generate a 64-character hexadecimal encryption key:



```powershell

python -c "import secrets; print(secrets.token_hex(32))"

```



Copy the generated values into your `.env` file.



Never commit `.env` or share your private credentials.



## 4. PostgreSQL Setup



Install and start PostgreSQL.



Create a database named:



```sql

CREATE DATABASE cyberprotect_ai;

```



Configure the database credentials in your `.env` file.



Make sure PostgreSQL is running on the configured host and port.



## 5. Database Migrations



From the backend directory:



```powershell

python manage.py migrate

```



Check the Django configuration:



```powershell

python manage.py check

```



## 6. AI Model and Dataset Setup



Some large AI files are excluded from GitHub because of repository size limits.



Obtain the following files from the project team through an approved shared storage location.



### DistilBERT Spam Model



Required directory:



```text

backend/cyberprotected-backend/models/distilbert_spam/

```



Required files:



- config.json

- model.safetensors

- tokenizer.json

- tokenizer_config.json



### Phishing URL Dataset



Required file:



```text

backend/cyberprotected-backend/detection/ml/PhiUSIIL_Phishing_URL_Dataset.csv

```



Other tracked ML files, including the XGBoost model and legitimate URL dataset, are already included in the repository.



Do not rename the model files or change their directory structure without updating the corresponding application code.



## 7. Start the Backend



From:



```text

backend/cyberprotected-backend/

```



Run:



```powershell

python manage.py runserver

```



Backend development address:



http://127.0.0.1:8000/



## 8. Frontend Setup



Open a second terminal:



```powershell

cd frontend

```



Install dependencies:



```powershell

npm ci

```



Start the frontend:



```powershell

npm run dev

```



Frontend development address:



http://localhost:5173/



## 9. API Endpoints



### Detection APIs



| Method | Endpoint | Purpose |

|---|---|---|

| POST | /api/url-check/ | Phishing URL detection |

| POST | /api/email-check/ | Spam email detection |



### Gmail APIs



| Endpoint | Purpose |

|---|---|

| /api/gmail/connect/ | Initiate Gmail connection |

| /api/gmail/callback/ | OAuth callback |

| /api/gmail/status/ | Check Gmail connection |

| /api/gmail/messages/ | Retrieve Gmail messages |
| /api/gmail/messages/<message_id>/ | Retrieve a specific Gmail message |



Gmail integration requires valid Google OAuth credentials and the configured redirect URI.



For local development, configure the authorized redirect URI in Google Cloud to match:



http://localhost:8000/api/gmail/callback/



## 10. Development Workflow



Before starting development:



```bash

git pull origin main

```



Create a feature branch:



```bash

git switch -c feature/your-feature-name

```



After making changes:



```bash

git add .

git commit -m "Describe your changes"

git push -u origin feature/your-feature-name

```



Create a Pull Request to merge your changes into `main`.



Do not commit:

- `.env` files

- `.venv` folders

- `node_modules`

- Python cache files

- Private credentials



## Troubleshooting



### Python not found



Use:



```powershell

py -3.13 --version

```



Ensure the virtual environment is activated.



### PostgreSQL connection error



Check:

- PostgreSQL service is running.

- Database exists.

- `.env` contains correct credentials.

- Host and port are correct.



### Vite not recognized



Run:



```powershell

npm ci

```



from the frontend directory.



### AI model not found



Verify that all required model files exist in the specified directories.



---



## Important Security Notes



- Never upload private credentials.

- Every developer should use their own `.env`.

- Generate separate JWT and encryption secrets for each environment.

- Do not commit large model files unless the team agrees on a suitable storage strategy.
