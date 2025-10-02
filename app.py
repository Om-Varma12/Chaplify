from flask import Flask, render_template, request, jsonify
import os
import shutil
from werkzeug.utils import secure_filename
from myBot import getMsg


app = Flask(
    __name__,
    static_folder='static',
    template_folder='templates'
)

os.makedirs('uploaded_pdfs', exist_ok=True)



@app.route('/')
def main():
    UPLOAD_FOLDER = 'uploaded_pdfs'
    app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

    # Delete the folder only if it exists
    if os.path.exists(UPLOAD_FOLDER):
        shutil.rmtree(UPLOAD_FOLDER)

    # Recreate the folder
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)

    return render_template('main.html')


@app.route('/upload-pdf', methods=['POST'])
def upload():
    if 'pdf_file' not in request.files:
        return "No file part in the request", 400

    file = request.files['pdf_file']

    if file.filename == '':
        return "No file selected", 400

    if not file.filename.endswith('.pdf'):
        return "Only PDF files are allowed", 400

    filename = secure_filename(file.filename)
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(filepath)

    return "PDF uploaded successfully."


@app.route('/ask-q', methods=['POST'])
def askQ():
    data = request.get_json()
    question = data.get('question')

    result = getMsg(question)

    return jsonify({
        "answer": result
    })
    # try:
    #     data = result.json()
    #     if 'choices' in data:
    #         return data['choices'][0]['message']['content']
    #     else:
    #         print("⚠️ Unexpected response format:", data)
    #         return "Sorry, I couldn't understand the response from the server."
    # except Exception as e:
    #     print("❌ JSON decode or fetch error:", str(e))
    #     return "Oops! Something went wrong while processing your question."


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
