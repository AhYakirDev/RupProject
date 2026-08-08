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
    public class QuizAttemptRepository : IQuizAttemptRepository
    {
        private readonly WorldProjectDbContext _context;

        public QuizAttemptRepository(WorldProjectDbContext context)
        {
            _context = context;
        }

        public async Task AddAsync(QuizAttempt attempt)
        {
            await _context.QuizAttempts.AddAsync(attempt);
            await _context.SaveChangesAsync();
        }

        public async Task<QuizAttempt?> GetActiveAttemptAsync(
            int userId,
            string quizType)
        {
            return await _context.QuizAttempts
                .FirstOrDefaultAsync(x =>
                    x.UserId == userId &&
                    x.QuizType == quizType &&
                    !x.IsCompleted);
        }

        public async Task UpdateAsync(QuizAttempt attempt)
        {
            _context.QuizAttempts.Update(attempt);
            await _context.SaveChangesAsync();
        }
    }
}