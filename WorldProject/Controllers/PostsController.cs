using Microsoft.AspNetCore.Mvc;
using WorldProject.Business.Services;
using WorldProject.Models.Entities;

public class CreatePostRequest
{
    public int userId { get; set; }
    public int countryId { get; set; }
    public string content { get; set; }
}

namespace WorldProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PostsController : ControllerBase
    {
        private readonly IPostService _postService;

        public PostsController(IPostService postService)
        {
            _postService = postService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _postService.GetAllAsync());
        }

        [HttpGet("country/{countryId}")]
        public async Task<IActionResult> GetByCountry(int countryId)
        {
            return Ok(await _postService.GetByCountryIdAsync(countryId));
        }

        [HttpPost]
        public async Task<IActionResult> Add([FromBody] CreatePostRequest request)
        {
            var post = new Post
            {
                UserId = request.userId,
                CountryId = request.countryId,
                Content = request.content,
                CreatedAt = DateTime.Now
            };

            var added = await _postService.AddAsync(post);

            if (!added)
                return Unauthorized("User is locked or does not exist");

            return Ok("Post created");
        }

        [HttpPut("{postId}")]
        public async Task<IActionResult> Update(
            int postId,
            int userId,
            string content)
        {
            var updated =
                await _postService.UpdateAsync(postId, userId, content);

            if (!updated)
                return BadRequest("Post not found or user is not the owner");

            return Ok("Post updated");
        }

        [HttpDelete("{postId}")]
        public async Task<IActionResult> Delete(
            int postId,
            int userId)
        {
            var deleted =
                await _postService.DeleteAsync(postId, userId);

            if (!deleted)
                return BadRequest("Post not found or user is not the owner");

            return Ok("Post deleted");
        }
    }
}