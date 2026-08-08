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
    public class UserPreferenceRepository : IUserPreferenceRepository
    {
        private readonly WorldProjectDbContext _context;

        public UserPreferenceRepository(WorldProjectDbContext context)
        {
            _context = context;
        }

        public async Task<List<UserPreference>> GetByUserIdAsync(int userId)
        {
            return await _context.UserPreferences
                .Where(x => x.UserId == userId)
                .ToListAsync();
        }

        public async Task AddAsync(UserPreference preference)
        {
            await _context.UserPreferences.AddAsync(preference);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var preference = await _context.UserPreferences.FindAsync(id);

            if (preference != null)
            {
                _context.UserPreferences.Remove(preference);
                await _context.SaveChangesAsync();
            }
        }
    }
}
