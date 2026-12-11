using CafeManagementApi.DTOs;
using CafeManagementApi.Exceptions;
using CafeManagementApi.Security;
using CafeManagementApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CafeManagementApi.Controllers;

[ApiController]
[Route("api/consoles")]
[Authorize]
public sealed class ConsolesController : ControllerBase
{
    private readonly ConsoleService _consoleService;

    public ConsolesController(
        ConsoleService consoleService)
    {
        _consoleService = consoleService;
    }

    // GET: api/consoles
    [HttpGet]
    public async Task<
        ActionResult<IReadOnlyList<ConsoleResponseDto>>>
        GetAll(CancellationToken cancellationToken)
    {
        var consoles = await _consoleService
            .GetAllAsync(cancellationToken);

        return Ok(consoles);
    }

    // GET: api/consoles/1
    [HttpGet("{id:int:min(1)}")]
    public async Task<ActionResult<ConsoleResponseDto>>
        GetById(
            int id,
            CancellationToken cancellationToken)
    {
        try
        {
            var console = await _consoleService
                .GetByIdAsync(id, cancellationToken);

            return Ok(console);
        }
        catch (ConsoleException exception)
        {
            return Problem(
                detail: exception.Message,
                statusCode: exception.StatusCode);
        }
    }

    // POST: api/consoles
    [HttpPost]
    [Authorize(Roles = AuthConstants.AdminRole)]
    public async Task<ActionResult<ConsoleResponseDto>>
        Create(
            [FromBody] CreateConsoleDto request,
            CancellationToken cancellationToken)
    {
        try
        {
            var console = await _consoleService
                .CreateAsync(request, cancellationToken);

            return CreatedAtAction(
                nameof(GetById),
                new { id = console.Id },
                console);
        }
        catch (ConsoleException exception)
        {
            return Problem(
                detail: exception.Message,
                statusCode: exception.StatusCode);
        }
    }

    // PUT: api/consoles/1
    [HttpPut("{id:int:min(1)}")]
    [Authorize(Roles = AuthConstants.AdminRole)]
    public async Task<ActionResult<ConsoleResponseDto>>
        Update(
            int id,
            [FromBody] UpdateConsoleDto request,
            CancellationToken cancellationToken)
    {
        try
        {
            var console = await _consoleService
                .UpdateAsync(
                    id,
                    request,
                    cancellationToken);

            return Ok(console);
        }
        catch (ConsoleException exception)
        {
            return Problem(
                detail: exception.Message,
                statusCode: exception.StatusCode);
        }
    }

    // DELETE: api/consoles/1
    [HttpDelete("{id:int:min(1)}")]
    [Authorize(Roles = AuthConstants.AdminRole)]
    public async Task<IActionResult> Delete(
        int id,
        CancellationToken cancellationToken)
    {
        try
        {
            await _consoleService.DeleteAsync(
                id,
                cancellationToken);

            return NoContent();
        }
        catch (ConsoleException exception)
        {
            return Problem(
                detail: exception.Message,
                statusCode: exception.StatusCode);
        }
    }
}