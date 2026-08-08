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
    public class UserCountryRepository : IUserCountryRepository
    {
        private readonly WorldProjectDbContext _context;

        public UserCountryRepository(WorldProjectDbContext context)
        {
            _context = context;
        }

        public async Task<List<UserCountry>> GetByUserIdAsync(int userId)
        {
            return await _context.UserCountries
                .Include(x => x.Country)
                .Where(x => x.UserId == userId)
                .ToListAsync();
        }

        public async Task<UserCountry?> GetAsync(int userId, int countryId)
        {
            return await _context.UserCountries
                .FirstOrDefaultAsync(x =>
                    x.UserId == userId &&
                    x.CountryId == countryId);
        }

        public async Task AddAsync(UserCountry item)
        {
            await _context.UserCountries.AddAsync(item);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(UserCountry item)
        {
            _context.UserCountries.Remove(item);
            await _context.SaveChangesAsync();
        }
        public async Task UpdateAsync(UserCountry item)
        {
            _context.UserCountries.Update(item);
            await _context.SaveChangesAsync();
        }
    }
}