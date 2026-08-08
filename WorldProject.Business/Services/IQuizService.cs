using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public interface IQuizService
    {
        Task<List<QuizQuestion>> GetByTypeAsync(string quizType);
        Task AddAsync(QuizQuestion question);
        Task<bool> CheckAnswerAsync(int questionId, string answer);
    }
}
