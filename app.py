"""
Vercel entrypoint — imports the Flask app from the GB_Cinemas package.
Vercel auto-detects this file and serves the `app` object.
"""
from GB_Cinemas.app import app
