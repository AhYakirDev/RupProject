using Microsoft.AspNetCore.Mvc;
using WorldProject.Business.Services;

namespace WorldProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserCountriesController : ControllerBase
    {
        private readonly IUserCountryService _service;

        public UserCountriesController(IUserCountryService service)
        {
            _service = service;
        }

        [HttpGet("{userId}")]
        public async Task<IActionResult> GetByUser(int userId)
        {
            var items = await _service.GetUserCountriesAsync(userId);
            return Ok(items);
        }

        [HttpPost]
        public async Task<IActionResult> Add(int userId,int countryId,string status)
        {
            var added = await _service.AddAsync(
                userId,
                countryId,
                status);

            if (!added)
                return BadRequest("Country already exists in user list");

            return Ok("Country added to user list");
        }

        [HttpDelete]
        public async Task<IActionResult> Delete(int userId,int countryId)
        {
            var deleted = await _service.DeleteAsync(userId, countryId);

            if (!deleted)
                return NotFound();

            return Ok("Country removed from user list");
        }
        [HttpPut("status")]
        public async Task<IActionResult> ChangeStatus(int userId,int countryId,string status)
        {
            var updated =
                await _service.ChangeStatusAsync(userId, countryId, status);

            if (!updated)
                return NotFound();

            return Ok("Country list status updated");
        }
    }
}