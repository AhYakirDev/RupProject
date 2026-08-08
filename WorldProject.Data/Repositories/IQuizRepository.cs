using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Models.Entities;

namespace WorldProject.Data.Repositories
{
    public interface IQuizRepository
    {
        Task<List<QuizQuestion>> GetByTypeAsync(string quizType);
        Task AddAsync(QuizQuestion question);
        Task<QuizQuestion?> GetByIdAsync(int id);
    }
}