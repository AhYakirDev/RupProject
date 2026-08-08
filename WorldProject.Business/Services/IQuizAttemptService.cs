using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public interface IQuizAttemptService
    {
        Task<QuizAttempt> StartAsync(int userId, string quizType);
        Task<bool> IsAttemptValidAsync(int userId, string quizType, int timeLimitSeconds);
        Task<bool> CompleteAsync(int userId, string quizType);
    }
}
