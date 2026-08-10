using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Data.Repositories;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _repository;

        public UserService(IUserRepository repository)
        {
            _repository = repository;
        }

        public async Task<List<User>> GetAllUsersAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            return await _repository.GetByEmailAsync(email);
        }

        public async Task<User?> GetByIdAsync(int userId)
        {
            return await _repository.GetByIdAsync(userId);
        }

        public async Task AddUserAsync(User user)
        {
            await _repository.AddAsync(user);
        }
        public async Task<bool> SetLockStatusAsync(int userId, bool isLocked)
        {
            var user = await _repository.GetByIdAsync(userId);

            if (user == null)
                return false;

            user.IsLocked = isLocked;
            await _repository.UpdateAsync(user);

            return true;
        }
        public async Task AddLoginLogAsync(int userId)
        {
            await _repository.AddLoginLogAsync(new LoginLog
            {
                UserId = userId
            });
        }
        public async Task<bool> UpdateUserAsync(int userId, User updatedUser)
        {
            var user = await _repository.GetByIdAsync(userId);

            if (user == null)
                return false;

            user.Username = updatedUser.Username;
            user.Email = updatedUser.Email;

            await _repository.UpdateAsync(user);
            return true;
        }
        public async Task<bool> AddPointsAsync(int userId, int points)
        {
            var user = await _repository.GetByIdAsync(userId);

            if (user == null)
                return false;

            user.Points += points;
            await _repository.UpdateAsync(user);

            return true;
        }
    }
}
