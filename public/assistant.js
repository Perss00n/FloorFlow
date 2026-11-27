const form = document.getElementById('assistant-form');
const questionInput = document.getElementById('question');
const assistantMessage = document.getElementById('assistant-message');
const chatMessages = document.getElementById('chat-messages');
const submitButton = form.querySelector('button');

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const question = questionInput.value.trim();

    if (!question) {
        return;
    }

    submitButton.disabled = true;
    questionInput.disabled = true;
    assistantMessage.textContent = 'Thinking...';

    try {
        const response = await fetch('/api/assistant/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ question })
        });

        if (response.status === 429) {
            const result = await response.json();
            assistantMessage.textContent = result.error;
            return;
        }

        if (!response.ok) {
            throw new Error('Assistant request failed');
        }

        const result = await response.json();

        const message = document.createElement('div');
        message.className = 'chat-message';

        const questionText = document.createElement('h3');
        questionText.textContent = question;

        const answerText = document.createElement('p');
        answerText.textContent = result.answer;

        const details = document.createElement('details');
        const summary = document.createElement('summary');
        const sql = document.createElement('pre');

        summary.textContent = 'Show SQL';
        sql.textContent = result.sql;

        details.appendChild(summary);
        details.appendChild(sql);

        message.appendChild(questionText);
        message.appendChild(answerText);
        message.appendChild(details);

        chatMessages.appendChild(message);

        questionInput.value = '';
        assistantMessage.textContent = '';
    } catch {
        assistantMessage.textContent = 'Could not get an answer. Please try again.';
    } finally {
        submitButton.disabled = false;
        questionInput.disabled = false;
    }
});