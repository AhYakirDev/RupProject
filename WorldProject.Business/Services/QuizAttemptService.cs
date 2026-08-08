using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Data.Repositories;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public class QuizAttemptService : IQuizAttemptService
    {
        private readonly IQuizAttemptRepository _repository;

        public QuizAttemptService(IQuizAttemptRepository repository)
        {
            _repository = repository;
        }

        public async Task<QuizAttempt> StartAsync(int userId, string quizType)
        {
            var attempt = new QuizAttempt
            {
                UserId = userId,
                QuizType = quizType
            };

            await _repository.AddAsync(attempt);
            return attempt;
        }

        public async Task<bool> IsAttemptValidAsync(
            int userId,
            string quizType,
            int timeLimitSeconds)
        {
            var attempt =
                await _repository.GetActiveAttemptAsync(userId, quizType);

            if (attempt == null)
                return false;

            return DateTime.Now <=
                   attempt.StartedAt.AddSeconds(timeLimitSeconds);
        }

        public async Task<bool> CompleteAsync(int userId, string quizType)
        {
            var attempt =
                await _repository.GetActiveAttemptAsync(userId, quizType);

            if (attempt == null)
                return false;

            attempt.IsCompleted = true;
            await _repository.UpdateAsync(attempt);

            return true;
        }
    }
}
