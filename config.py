import os
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv('GROQ_API_KEY', 'addC')

GROQ_BASE_URL = 'add'
GROQ_MODEL = 'llama-3.3-70b-versatile'
