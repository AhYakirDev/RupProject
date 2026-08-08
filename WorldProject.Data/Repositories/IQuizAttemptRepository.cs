using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Models.Entities;

namespace WorldProject.Data.Repositories
{
    public interface IQuizAttemptRepository
    {
        Task AddAsync(QuizAttempt attempt);
        Task<QuizAttempt?> GetActiveAttemptAsync(int userId, string quizType);
        Task UpdateAsync(QuizAttempt attempt);
    }
}