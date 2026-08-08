using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Data.Repositories;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{

    public class PostService : IPostService
    {
        private readonly IPostRepository _repository;

        public PostService(IPostRepository repository)
        {
            _repository = repository;
        }

        public Task<List<Post>> GetAllAsync()
        {
            return _repository.GetAllAsync();
        }

        public Task<List<Post>> GetByCountryIdAsync(int countryId)
        {
            return _repository.GetByCountryIdAsync(countryId);
        }

        public async Task<bool> AddAsync(Post post)
        {
            var user = await _userRepository.GetByIdAsync(post.UserId);

            if (user == null || user.IsLocked)
                return false;

            await _repository.AddAsync(post);
            return true;
        }

        public async Task<bool> UpdateAsync(
            int postId,
            int userId,
            string content)
        {
            var post = await _repository.GetByIdAsync(postId);

            if (post == null || post.UserId != userId)
                return false;

            post.Content = content;
            await _repository.UpdateAsync(post);

            return true;
        }

        public async Task<bool> DeleteAsync(int postId, int userId)
        {
            var post = await _repository.GetByIdAsync(postId);

            if (post == null || post.UserId != userId)
                return false;

            await _repository.DeleteAsync(post);

            return true;
        }
        private readonly IUserRepository _userRepository;
        public PostService(
    IPostRepository repository,
    IUserRepository userRepository)
        {
            _repository = repository;
            _userRepository = userRepository;
        }

    }
}
