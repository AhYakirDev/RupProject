using Microsoft.AspNetCore.Mvc;
using WorldProject.Business.Services;
using WorldProject.Models.Entities;
using System.IdentityModel.Tokens.Jwt;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;
using System.Text;
// using BCrypt.Net; // TODO: Install BCrypt.Net-Next

namespace WorldProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IUserService _userService;
        private readonly IConfiguration _configuration;

        public AuthController(IUserService userService, IConfiguration configuration)
        {
            _userService = userService;
            _configuration = configuration;
        }

        private string GenerateJwtToken(User user)
        {
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:SecretKey"] ?? "your-secret-key-min-32-chars-here!"));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.Role, user.Role)
            };

            var token = new JwtSecurityToken(
                issuer: "ahyakir",
                audience: "worldexplorer",
                claims: claims,
                expires: DateTime.UtcNow.AddHours(24),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password) || string.IsNullOrWhiteSpace(request.Username))
            {
                return BadRequest(new { message = "Email, username, and password are required" });
            }

            var existingUser = await _userService.GetByEmailAsync(request.Email);

            if (existingUser != null)
            {
                return BadRequest(new { message = "User already exists" });
            }

            var hashedPassword = request.Password; // TODO: Use BCrypt for production

            var newUser = new User
            {
                Username = request.Username,
                Email = request.Email,
                Password = hashedPassword,
                Role = "User",
                IsLocked = false,
                Points = 0
            };

            await _userService.AddUserAsync(newUser);

            var token = GenerateJwtToken(newUser);

            return Ok(new
            {
                token = token,
                user = new
                {
                    id = newUser.Id,
                    name = newUser.Username,
                    email = newUser.Email,
                    role = newUser.Role,
                    points = newUser.Points
                }
            });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest(new { message = "Email and password are required" });
            }

            var user = await _userService.GetByEmailAsync(request.Email);

            if (user == null)
                return Unauthorized(new { message = "User not found" });

            if (user.IsLocked)
                return Unauthorized(new { message = "User is locked" });

            if (request.Password != user.Password) // TODO: Use BCrypt for production
                return Unauthorized(new { message = "Wrong password" });

            await _userService.AddLoginLogAsync(user.Id);

            var token = GenerateJwtToken(user);

            return Ok(new
            {
                token = token,
                user = new
                {
                    id = user.Id,
                    name = user.Username,
                    email = user.Email,
                    role = user.Role,
                    points = user.Points
                }
            });
        }

        [HttpPut("user/{userId}")]
        public async Task<IActionResult> UpdateUser(int userId, User updatedUser)
        {
            var updated = await _userService.UpdateUserAsync(userId, updatedUser);

            if (!updated)
                return NotFound(new { message = "User not found" });

            return Ok(new { message = "User updated" });
        }

        [HttpPut("user/{userId}/password")]
        public async Task<IActionResult> ChangePassword(int userId, [FromBody] ChangePasswordRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.OldPassword) || string.IsNullOrWhiteSpace(request.NewPassword))
                return BadRequest(new { message = "Old password and new password are required" });

            var user = await _userService.GetByIdAsync(userId);
            if (user == null)
                return NotFound(new { message = "User not found" });

            if (request.OldPassword != user.Password) // TODO: Use BCrypt for production
                return Unauthorized(new { message = "Old password is incorrect" });

            user.Password = request.NewPassword; // TODO: Use BCrypt for production
            await _userService.UpdateUserAsync(userId, user);

            return Ok(new { message = "Password changed successfully" });
        }
    }

    public class LoginRequest
    {
        public string Email { get; set; }
        public string Password { get; set; }
    }

    public class RegisterRequest
    {
        public string Username { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
    }

    public class ChangePasswordRequest
    {
        public string OldPassword { get; set; }
        public string NewPassword { get; set; }
    }
}