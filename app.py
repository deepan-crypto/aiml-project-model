from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import pipeline
import nltk
import ssl

try:
    _create_unverified_https_context = ssl._create_unverified_context
except AttributeError:
    pass
else:
    ssl._create_default_https_context = _create_unverified_https_context

nltk.download('punkt')

print("Loading question generation model...")
# Using a specific revision to ensure consistency
question_generator = pipeline("text2text-generation", model="valhalla/t5-base-qg-hl")
print("Model loaded successfully!")


app = Flask(__name__)

CORS(app)

@app.route('/generate-quiz', methods=['POST'])
def generate_quiz():
    """
    This function handles the API request to generate a quiz.
    It expects a JSON payload with a 'context' key.
    """
    data = request.get_json()
    if not data or 'context' not in data:
        return jsonify({'error': 'No context provided in the request.'}), 400

    context = data['context']

    sentences = nltk.sent_tokenize(context)


    max_questions = 10
    sentences = sentences[:max_questions]

    generated_questions = []

    print(f"Generating questions for {len(sentences)} sentences...")

    # 2. Generate a question for each sentence.
    for sentence in sentences:
        try:
            output = question_generator(sentence, max_length=64, num_beams=4)
            question = output[0]['generated_text'].split('<sep>')[0].strip()
            # Basic validation to ensure the question is meaningful
            if question.endswith('?') and len(question.split()) > 3:
                 generated_questions.append({'question': question, 'context': sentence})
        except Exception as e:
            print(f"Error generating question for sentence: '{sentence}'. Error: {e}")


    print(f"Successfully generated {len(generated_questions)} questions.")

    return jsonify({'quiz': generated_questions})

# --- Run the App ---
if __name__ == '__main__':

    app.run(host='0.0.0.0', port=5000)
