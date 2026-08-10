using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Data.Repositories;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public class QuizService : IQuizService
    {
        private readonly IQuizRepository _repository;

        public QuizService(IQuizRepository repository)
        {
            _repository = repository;
        }

        public Task<List<QuizQuestion>> GetByTypeAsync(string quizType)
        {
            return _repository.GetByTypeAsync(quizType);
        }

        public Task AddAsync(QuizQuestion question)
        {
            return _repository.AddAsync(question);
        }

        public async Task<bool> CheckAnswerAsync(int questionId, string answer)
        {
            var question = await _repository.GetByIdAsync(questionId);

            if (question == null)
                return false;

            // Trim whitespace and compare case-insensitively
            var normalizedCorrect = question.CorrectAnswer?.Trim().ToLower() ?? "";
            var normalizedAnswer = answer?.Trim().ToLower() ?? "";

            Console.WriteLine($"[Quiz] Checking answer for Q{questionId}:");
            Console.WriteLine($"  Expected: '{normalizedCorrect}'");
            Console.WriteLine($"  Got:      '{normalizedAnswer}'");
            Console.WriteLine($"  Match: {normalizedCorrect == normalizedAnswer}");

            return normalizedCorrect == normalizedAnswer;
        }
    }
}