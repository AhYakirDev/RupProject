using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public interface IUserPreferenceService
    {
        Task<List<UserPreference>> GetByUserIdAsync(int userId);
        Task AddAsync(UserPreference preference);
        Task DeleteAsync(int id);
    }
}