using Microsoft.AspNetCore.Mvc;
using Moq;
using StajAdSyncMonitor.Api.Controllers.V1;
using StajAdSyncMonitor.Api.Models;
using StajAdSyncMonitor.Data.Entities;
using StajAdSyncMonitor.Data.Models;
using StajAdSyncMonitor.Data.Repositories;
using Xunit;

namespace StajAdSyncMonitor.Tests.Unit.Controllers;

public class ADUsersControllerTests
{
    [Fact]
    public async Task GetAdUsers_WhenRepositoryReturnsUsers_ShouldReturnOkWithPagedDtoResult()
    {
        // Arrange
        var queryParams = new ADUserQueryParameters
        {
            Page = 1,
            PageSize = 10
        };

        var cancellationToken = CancellationToken.None;
        var repositoryMock = new Mock<IADUserRepository>();

        repositoryMock
            .Setup(repo => repo.GetAsync(queryParams, cancellationToken))
            .ReturnsAsync(new PagedResult<ADUser>
            {
                Items = new List<ADUser>
                {
                    CreateADUser(
                        id: 1,
                        name: "Can",
                        surname: "Colak",
                        employeeNumber: "EMP001")
                },
                Page = 1,
                PageSize = 10,
                TotalCount = 1
            });

        var controller = new ADUsersController(repositoryMock.Object);

        // Act
        var actionResult = await controller.GetAdUsers(queryParams, cancellationToken);

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(actionResult.Result);
        var result = Assert.IsType<PagedResult<ADUserDto>>(okResult.Value);

        Assert.Single(result.Items);
        Assert.Equal(1, result.Page);
        Assert.Equal(10, result.PageSize);
        Assert.Equal(1, result.TotalCount);

        var dto = result.Items.First();

        Assert.Equal(1, dto.Id);
        Assert.Equal("Can", dto.Name);
        Assert.Equal("Colak", dto.SurName);
        Assert.Equal("EMP001", dto.EmployeeNumber);
        Assert.Equal("I", dto.ActionType);

        repositoryMock.Verify(repo => repo.GetAsync(queryParams, cancellationToken), Times.Once);
    }

    [Fact]
    public async Task GetAdUsers_WhenRepositoryReturnsEmptyList_ShouldReturnOkWithEmptyPagedResult()
    {
        // Arrange
        var queryParams = new ADUserQueryParameters
        {
            Page = 1,
            PageSize = 10
        };

        var cancellationToken = CancellationToken.None;
        var repositoryMock = new Mock<IADUserRepository>();

        repositoryMock
            .Setup(repo => repo.GetAsync(queryParams, cancellationToken))
            .ReturnsAsync(new PagedResult<ADUser>
            {
                Items = new List<ADUser>(),
                Page = 1,
                PageSize = 10,
                TotalCount = 0
            });

        var controller = new ADUsersController(repositoryMock.Object);

        // Act
        var actionResult = await controller.GetAdUsers(queryParams, cancellationToken);

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(actionResult.Result);
        var result = Assert.IsType<PagedResult<ADUserDto>>(okResult.Value);

        Assert.Empty(result.Items);
        Assert.Equal(1, result.Page);
        Assert.Equal(10, result.PageSize);
        Assert.Equal(0, result.TotalCount);
        Assert.Equal(0, result.TotalPages);

        repositoryMock.Verify(repo => repo.GetAsync(queryParams, cancellationToken), Times.Once);
    }

    [Fact]
    public async Task GetAdUsers_WhenRepositoryReturnsUndefinedValues_ShouldReturnCleanedDtoValues()
    {
        // Arrange
        var queryParams = new ADUserQueryParameters();
        var cancellationToken = CancellationToken.None;
        var repositoryMock = new Mock<IADUserRepository>();

        repositoryMock
            .Setup(repo => repo.GetAsync(queryParams, cancellationToken))
            .ReturnsAsync(new PagedResult<ADUser>
            {
                Items = new List<ADUser>
                {
                    CreateADUser(
                        id: 1,
                        name: "undefined",
                        surname: "undefined",
                        employeeNumber: "EMP001")
                },
                Page = 1,
                PageSize = 25,
                TotalCount = 1
            });

        var controller = new ADUsersController(repositoryMock.Object);

        // Act
        var actionResult = await controller.GetAdUsers(queryParams, cancellationToken);

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(actionResult.Result);
        var result = Assert.IsType<PagedResult<ADUserDto>>(okResult.Value);

        var dto = Assert.Single(result.Items);

        Assert.Null(dto.Name);
        Assert.Null(dto.SurName);
        Assert.Equal("EMP001", dto.EmployeeNumber);

        repositoryMock.Verify(repo => repo.GetAsync(queryParams, cancellationToken), Times.Once);
    }

    private static ADUser CreateADUser(
        int id,
        string name,
        string surname,
        string employeeNumber)
    {
        return new ADUser
        {
            Id = id,
            Name = name,
            SecondName = "SecondName",
            NameTercih = name,
            SurName = surname,
            SecondSurName = "SecondSurName",
            SurNameTercih = surname,
            City = "Izmir",
            Office = "Izmir Office",
            Company = "Test Company",
            Department = "IT",
            State = "Active",
            Title = "Intern",
            MobilePhone = "5551234567",
            EmployeeNumber = employeeNumber,
            ManagerEmployeeNumber = "MGR001",
            Country = "TR",
            Manager = "Test Manager",
            CreateTime = DateTimeOffset.UtcNow,
            UpdateTime = DateTimeOffset.UtcNow,
            Status = "New",
            ActionType = "I",
            DisplayName = $"{name} {surname}",
            ReferenceGuid = $"ref-{id}",
            TermDate = "2026-12-31"
        };
    }
}
