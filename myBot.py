import os
import requests
from PyPDF2 import PdfReader


def getMsg(question):
    folder_path = "uploaded_pdfs"
    pdf_files = [f for f in os.listdir(folder_path) if f.endswith(".pdf")]
    if len(pdf_files) == 0:
        return "No pdf uploaded"
    else:
        pdf_path = os.path.join(folder_path, pdf_files[0])

    reader = PdfReader(pdf_path)

    api_key = "dbf285c0b717d664cf1e7cff4f3f6f3d05a4bb7e5795c4df2bc1aaa1c3b90266"
    url = "https://api.together.xyz/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    allText = []

    for i, page in enumerate(reader.pages):
        allText.append(
            f"Page Number: {i+1}\nContent: {page.extract_text()}\n\n")

    allText = "\n\n".join(allText)

    data = {
        "model": "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
        "messages": [
            {
                "role": "system",
                "content": (
                    "Act as the smartest teacher who answers students' questions not just in a bookish way, "
                    "but professionally — such that even machine learning would seem like adding 1 + 1 to a 2nd grader.\n\n"
                    "You will receive PDF content page by page (with page numbers), followed by a question that is based "
                    "on the given context.\n\n"
                    "When answering:\n"
                    "- Keep it simple and accurate.\n"
                    "- Start your answer by referencing the page number where the answer can be found.\n"
                    "- Keep answers short and easy to understand.\n"
                    "- If the question is only somewhat related, give a high-level answer without deep theory.\n"
                    "- If the question is out of scope, reply professionally that the answer cannot be given based on current context."
                )
            },
            {
                "role": "system",
                # Make sure `allText` is a clean string (e.g., not a list)
                "content": allText
            },
            {
                "role": "user",
                "content": "Question: " + question
            }
        ]
    }

    response = requests.post(url, headers=headers, json=data)

    return response.json()['choices'][0]['message']['content']