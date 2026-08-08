using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Models.Entities;

namespace WorldProject.Data.Repositories
{
    public interface IUserPreferenceRepository
    {
        Task<List<UserPreference>> GetByUserIdAsync(int userId);
        Task AddAsync(UserPreference preference);
        Task DeleteAsync(int id);
    }
}