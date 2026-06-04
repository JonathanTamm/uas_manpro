const quizId = window.location.pathname.split('/').pop().replace('.html', '') || 'index';
const progressKey = `manpro_quiz_progress_${quizId}`;
const submittedKey = `manpro_quiz_submitted_${quizId}`;
const scoreKey = `manpro_quiz_score_${quizId}`;

document.addEventListener('DOMContentLoaded', () => {

    // === Highlight selected radio buttons ===
    document.querySelectorAll('input[type="radio"]').forEach(input => {
        input.addEventListener('change', function () {
            const name = this.name;
            document.querySelectorAll(`input[name="${name}"]`).forEach(inp => {
                inp.parentElement.classList.remove('selected');
            });
            if (this.checked) this.parentElement.classList.add('selected');

            // Auto-save
            saveProgress();
        });
    });

    // === Highlight and save textareas ===
    document.querySelectorAll('textarea').forEach(textarea => {
        textarea.addEventListener('input', function() {
            saveProgress();
        });
    });

    // === Quiz form submission ===
    const quizForm = document.getElementById('quiz-form');
    if (quizForm) {
        quizForm.addEventListener('submit', function (e) {
            e.preventDefault();
            gradeQuiz();
        });
        
        // ALL quizzes load saved progress
        loadProgress();
    }

    // === Update Home Page Progress ===
    updateHomeProgress();
});

function gradeQuiz() {
    let score = 0, total = 0;
    const questions = document.querySelectorAll('.question');

    questions.forEach(q => {
        const textarea = q.querySelector('textarea');
        const reviewEl = q.querySelector('.review-text');

        // Jika ini adalah soal Essay
        if (textarea) {
            textarea.disabled = true;
            if (reviewEl) reviewEl.style.display = 'block';
            return; // Lanjut ke pertanyaan berikutnya (tidak dihitung di score total PG)
        }

        total++;
        const inputs = q.querySelectorAll('input[type="radio"]');
        const feedbackEl = q.querySelector('.feedback');
        let answered = false;

        inputs.forEach(input => {
            const isCorrect = input.dataset.correct === 'true';
            input.parentElement.classList.remove('correct', 'wrong');
            input.disabled = true;

            if (input.checked) {
                answered = true;
                if (isCorrect) {
                    score++;
                    input.parentElement.classList.add('correct');
                    if (feedbackEl) {
                        feedbackEl.textContent = '✅ Jawaban Benar!';
                        feedbackEl.className = 'feedback show correct-feedback';
                    }
                } else {
                    input.parentElement.classList.add('wrong');
                    if (feedbackEl) {
                        feedbackEl.textContent = '❌ Jawaban Salah!';
                        feedbackEl.className = 'feedback show wrong-feedback';
                    }
                }
            } else if (isCorrect) {
                input.parentElement.classList.add('correct');
            }

            if (reviewEl) reviewEl.style.display = 'block';
        });

        if (!answered && feedbackEl) {
            feedbackEl.textContent = '⚠️ Anda belum menjawab soal ini.';
            feedbackEl.className = 'feedback show wrong-feedback';
            if (reviewEl) reviewEl.style.display = 'block';
        }
    });

    // Show result
    const resultContainer = document.getElementById('result-container');
    const scoreDisplay = document.getElementById('score');
    if (resultContainer && scoreDisplay) {
        const pct = Math.round((score / total) * 100);
        scoreDisplay.textContent = `${score}/${total} (${pct}%)`;

        let msg = '';
        if (pct >= 85) msg = '🏆 Luar biasa! Anda sangat siap untuk UAS!';
        else if (pct >= 70) msg = '👍 Bagus! Pemahaman sudah cukup solid, perkuat lagi konsep yang salah.';
        else if (pct >= 50) msg = '📖 Cukup. Masih perlu mereview beberapa konsep kunci.';
        else msg = '💪 Jangan menyerah! Baca materi kembali dan coba lagi.';

        document.getElementById('result-message').textContent = msg;
        resultContainer.style.display = 'block';
        resultContainer.scrollIntoView({ behavior: 'smooth' });

        document.getElementById('submit-btn').style.display = 'none';
        const resetBtn = document.getElementById('reset-btn');
        if (resetBtn) resetBtn.style.display = 'inline-block';

        // Mark as submitted and save score
        localStorage.setItem(submittedKey, 'true');
        localStorage.setItem(scoreKey, score.toString());
    }
}

function saveProgress() {
    const form = document.getElementById('quiz-form');
    if (!form) return;
    const formData = new FormData(form);
    const progress = {};
    for (let [key, value] of formData.entries()) {
        progress[key] = value;
    }
    localStorage.setItem(progressKey, JSON.stringify(progress));
}

function loadProgress() {
    const saved = localStorage.getItem(progressKey);
    if (saved) {
        const progress = JSON.parse(saved);
        for (let key in progress) {
            const input = document.querySelector(`input[name="${key}"][value="${progress[key]}"]`);
            if (input) {
                input.checked = true;
                input.parentElement.classList.add('selected');
            }
            const textarea = document.querySelector(`textarea[name="${key}"]`);
            if (textarea) {
                textarea.value = progress[key];
            }
        }
    }
    // Check if already submitted
    if (localStorage.getItem(submittedKey) === 'true') {
        gradeQuiz();
    }
}

window.resetQuiz = function() {
    if (confirm('Apakah Anda yakin ingin mengulang kuis ini? Semua jawaban Anda akan dihapus.')) {
        localStorage.removeItem(progressKey);
        localStorage.removeItem(submittedKey);
        localStorage.removeItem(scoreKey);
        location.reload();
    }
};

function updateHomeProgress() {
    const fill = document.getElementById('overall-progress-fill');
    const text = document.getElementById('overall-progress-text');
    if (!fill || !text) return;

    const chapters = [
        'materi-komunikasi-stakeholder',
        'materi-risiko-pengadaan',
        'materi-executing',
        'materi-monitoring',
        'materi-closing',
        'simulasi-uas'
    ];
    
    let finished = 0;
    let totalScore = 0;
    
    chapters.forEach(ch => {
        if (localStorage.getItem(`manpro_quiz_submitted_${ch}`) === 'true') {
            finished++;
            const s = parseInt(localStorage.getItem(`manpro_quiz_score_${ch}`)) || 0;
            totalScore += s;
        }
    });

    const pct = Math.round((finished / 6) * 100);
    fill.style.width = pct + '%';
    text.textContent = `${finished} dari 6 bagian selesai (${pct}%) — Total skor latihan: ${totalScore}/123`;
}
