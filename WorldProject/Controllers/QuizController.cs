using Microsoft.AspNetCore.Mvc;
using WorldProject.Business.Services;
using WorldProject.Models.Entities;

namespace WorldProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class QuizController : ControllerBase
    {
        private readonly IQuizService _service;

        public QuizController(IQuizService service,IUserService userService,IQuizAttemptService attemptService)
        {
            _service = service;
            _userService = userService;
            _attemptService = attemptService;
        }
        [HttpPost("start")]
        public async Task<IActionResult> StartQuiz(int userId, string quizType)
        {
            var attempt = await _attemptService.StartAsync(userId, quizType);

            return Ok(attempt);
        }
        [HttpGet("{quizType}")]
        public async Task<IActionResult> GetQuiz(string quizType)
        {
            return Ok(await _service.GetByTypeAsync(quizType));
        }

        [HttpPost("question")]
        public async Task<IActionResult> AddQuestion(QuizQuestion question)
        {
            await _service.AddAsync(question);
            return Ok("Question added");
        }

        [HttpPost("check-answer")]
        public async Task<IActionResult> CheckAnswer(int questionId,int userId,string quizType,string answer)
        {
            var isValid = await _attemptService
                .IsAttemptValidAsync(userId, quizType, 600);

            if (!isValid)
                return BadRequest("Quiz time expired");

            var correct = await _service.CheckAnswerAsync(questionId, answer);

            if (correct)
                await _userService.AddPointsAsync(userId, 10);

            return Ok(new { correct });
        }

        private readonly IUserService _userService;
        private readonly IQuizAttemptService _attemptService;

        [HttpPut("complete")]
        public async Task<IActionResult> CompleteQuiz(int userId,string quizType)
        {
            var completed =
                await _attemptService.CompleteAsync(userId, quizType);

            if (!completed)
                return NotFound("Active quiz attempt not found");

            return Ok("Quiz completed");
        }
    }

}