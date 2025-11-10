class MLService {
  constructor() {
    this.modelEndpoint = 'https://deepang1902-quiz-generator-api.hf.space/generate_quiz';
  }

  async generateQuiz(request) {
    try {
      const response = await fetch(this.modelEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          topic: request.topic,
          num_questions: request.numberOfQuestions
        })
      });

      if (!response.ok) {
        throw new Error(`Model API returned ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        title: `Quiz on ${request.topic}`,
        description: `A ${request.difficulty} level quiz about ${request.topic}`,
        questions: data.map(q => ({
          question: q.question,
          options: [q.correct_answer, ...q.incorrect_answers],
          answer: 0,
          explanation: q.explanation || 'No explanation provided'
        }))
      };
    } catch (error) {
      console.error('Error generating quiz with ML model:', error);
      throw error;
    }
  }

  async generateQuestions(topic, difficulty, count) {
    try {
      const response = await fetch(this.modelEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          topic: topic,
          num_questions: count
        })
      });

      if (!response.ok) {
        throw new Error(`Model API returned ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      
      return data.map(q => ({
        question: q.question,
        options: [q.correct_answer, ...q.incorrect_answers],
        answer: 0, 
        explanation: q.explanation || 'No explanation provided'
      }));
    } catch (error) {
      console.error('Error generating questions with ML model:', error);
      throw error;
    }
  }
}

module.exports = { MLService };