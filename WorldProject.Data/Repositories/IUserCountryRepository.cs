using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Models.Entities;

namespace WorldProject.Data.Repositories
{
    public interface IUserCountryRepository
    {
        Task<List<UserCountry>> GetByUserIdAsync(int userId);
        Task<UserCountry?> GetAsync(int userId, int countryId);
        Task AddAsync(UserCountry item);
        Task DeleteAsync(UserCountry item);
        Task UpdateAsync(UserCountry item);
    }
}