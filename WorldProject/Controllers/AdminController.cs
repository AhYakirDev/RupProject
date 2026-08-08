using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WorldProject.Business.Services;
using WorldProject.Data.Context;

namespace WorldProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly IUserService _userService;

        public AdminController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpGet("users")]
        public async Task<IActionResult> GetUsers()
        {
            var users = await _userService.GetAllUsersAsync();
            return Ok(users);
        }

        [HttpPut("users/{userId}/lock")]
        public async Task<IActionResult> LockUser(int userId)
        {
            var updated = await _userService.SetLockStatusAsync(userId, true);

            if (!updated)
                return NotFound();

            return Ok("User locked");
        }

        [HttpPut("users/{userId}/unlock")]
        public async Task<IActionResult> UnlockUser(int userId)
        {
            var updated = await _userService.SetLockStatusAsync(userId, false);

            if (!updated)
                return NotFound();

            return Ok("User unlocked");
        }
        private readonly WorldProjectDbContext _context;

        public AdminController(
            IUserService userService,
            WorldProjectDbContext context)
        {
            _userService = userService;
            _context = context;
        }
        [HttpGet("statistics")]
        public async Task<IActionResult> GetStatistics()
        {
            var today = DateTime.Today;
            var tomorrow = today.AddDays(1);

            var statistics = new
            {
                Users = await _context.Users.CountAsync(),
                DailyLogins = await _context.LoginLogs
                .CountAsync(x => x.LoginDate >= today && x.LoginDate < tomorrow),
                CountriesImported = await _context.Countries.CountAsync(),
                SavedCountries = await _context.UserCountries.CountAsync(),
                PostsCreated = await _context.Posts.CountAsync()
            };
            

            return Ok(statistics);
        }
    }
}