using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Data.Repositories;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public class UserPreferenceService : IUserPreferenceService
    {
        private readonly IUserPreferenceRepository _repository;

        public UserPreferenceService(IUserPreferenceRepository repository)
        {
            _repository = repository;
        }

        public Task<List<UserPreference>> GetByUserIdAsync(int userId)
        {
            return _repository.GetByUserIdAsync(userId);
        }

        public Task AddAsync(UserPreference preference)
        {
            return _repository.AddAsync(preference);
        }

        public Task DeleteAsync(int id)
        {
            return _repository.DeleteAsync(id);
        }
    }
}