using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using WorldProject.Data.Context;
using WorldProject.Models.Entities;

namespace WorldProject.Data.Repositories
{
    public class QuizRepository : IQuizRepository
    {
        private readonly WorldProjectDbContext _context;

        public QuizRepository(WorldProjectDbContext context)
        {
            _context = context;
        }

        public async Task<List<QuizQuestion>> GetByTypeAsync(string quizType)
        {
            return await _context.QuizQuestions
                .Where(q => q.QuizType == quizType)
                .ToListAsync();
        }

        public async Task AddAsync(QuizQuestion question)
        {
            await _context.QuizQuestions.AddAsync(question);
            await _context.SaveChangesAsync();
        }
        public async Task<QuizQuestion?> GetByIdAsync(int id)
        {
            return await _context.QuizQuestions.FindAsync(id);
        }
    }
}