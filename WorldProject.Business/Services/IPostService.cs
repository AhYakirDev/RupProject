using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using WorldProject.Models.Entities;

namespace WorldProject.Business.Services
{
    public interface IPostService
    {
        Task<List<Post>> GetAllAsync();
        Task<List<Post>> GetByCountryIdAsync(int countryId);
        Task<bool> AddAsync(Post post);
        Task<bool> UpdateAsync(int postId, int userId, string content);
        Task<bool> DeleteAsync(int postId, int userId);
    }
}
