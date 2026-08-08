using Microsoft.AspNetCore.Mvc;
using WorldProject.Business.Services;
using WorldProject.Models.Entities;

namespace WorldProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserPreferencesController : ControllerBase
    {
        private readonly IUserPreferenceService _service;

        public UserPreferencesController(IUserPreferenceService service)
        {
            _service = service;
        }

        [HttpGet("{userId}")]
        public async Task<IActionResult> GetByUserId(int userId)
        {
            return Ok(await _service.GetByUserIdAsync(userId));
        }

        [HttpPost]
        public async Task<IActionResult> Add(UserPreference preference)
        {
            await _service.AddAsync(preference);
            return Ok("Preference added");
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return Ok("Preference deleted");
        }
    }
}