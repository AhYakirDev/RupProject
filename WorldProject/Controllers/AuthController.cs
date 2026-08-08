using Microsoft.AspNetCore.Mvc;
using WorldProject.Business.Services;
using WorldProject.Models.Entities;

namespace WorldProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IUserService _userService;

        public AuthController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(User user)
        {
            var existingUser = await _userService.GetByEmailAsync(user.Email);

            if (existingUser != null)
            {
                return BadRequest("User already exists");
            }

            await _userService.AddUserAsync(user);

            return Ok("User created");
        }
        [HttpPost("login")]
        public async Task<IActionResult> Login(User loginUser)
        {
            var user = await _userService.GetByEmailAsync(loginUser.Email);

            if (user == null)
                return Unauthorized("User not found");

            if (user.IsLocked)
                return Unauthorized("User is locked");

            if (user.Password != loginUser.Password)
                return Unauthorized("Wrong password");

            await _userService.AddLoginLogAsync(user.Id);

            return Ok("Login successful");
        }
        [HttpPut("user/{userId}")]
        public async Task<IActionResult> UpdateUser(int userId, User updatedUser)
        {
            var updated = await _userService.UpdateUserAsync(userId, updatedUser);

            if (!updated)
                return NotFound("User not found");

            return Ok("User updated");
        }
    }
}