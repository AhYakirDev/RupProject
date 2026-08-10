using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public interface IUserService
    {
        Task<List<User>> GetAllUsersAsync();

        Task<User?> GetByEmailAsync(string email);

        Task<User?> GetByIdAsync(int userId);

        Task AddUserAsync(User user);
        Task<bool> SetLockStatusAsync(int userId, bool isLocked);
        Task AddLoginLogAsync(int userId);
        Task<bool> UpdateUserAsync(int userId, User updatedUser);
        Task<bool> AddPointsAsync(int userId, int points);
    }
}
