USE [AdSync]
GO
/****** Object:  Table [dbo].[ADUser]    Script Date: 29.06.2026 12:32:45 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[ADUser](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](50) NOT NULL,
	[SecondName] [nvarchar](50) NULL,
	[NameTercih] [nvarchar](50) NOT NULL,
	[SurName] [nvarchar](50) NOT NULL,
	[SecondSurName] [nvarchar](50) NULL,
	[SurNameTercih] [nvarchar](50) NOT NULL,
	[City] [nvarchar](50) NOT NULL,
	[Office] [nvarchar](50) NOT NULL,
	[Company] [nvarchar](50) NOT NULL,
	[Department] [nvarchar](50) NOT NULL,
	[State] [nvarchar](100) NOT NULL,
	[Title] [nvarchar](50) NOT NULL,
	[MobilePhone] [nvarchar](30) NOT NULL,
	[EmployeeNumber] [nvarchar](30) NOT NULL,
	[ManagerEmployeeNumber] [nvarchar](30) NOT NULL,
	[Country] [nvarchar](50) NOT NULL,
	[Manager] [nvarchar](50) NOT NULL,
	[CreateTime] [datetimeoffset](7) NULL,
	[UpdateTime] [datetimeoffset](7) NULL,
	[Status] [nvarchar](10) NULL,
	[ActionType] [nvarchar](1) NOT NULL,
	[DisplayName] [nvarchar](50) NULL,
	[ReferenceGuid] [nvarchar](50) NULL,
	[TermDate] [varchar](10) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
SET IDENTITY_INSERT [dbo].[ADUser] ON 

INSERT [dbo].[ADUser] ([Id], [Name], [SecondName], [NameTercih], [SurName], [SecondSurName], [SurNameTercih], [City], [Office], [Company], [Department], [State], [Title], [MobilePhone], [EmployeeNumber], [ManagerEmployeeNumber], [Country], [Manager], [CreateTime], [UpdateTime], [Status], [ActionType], [DisplayName], [ReferenceGuid], [TermDate]) VALUES (959, N'Utku Yilmaz', N'undefined', N'utku', N'KIRCA', N'undefined', N'kirca', N'Istanbul', N'Istanbul - Orhanli Binasi', N'Shipeedy Lojistik A.S.', N'Export Partial Services', N'Shipeedy Lojistik / Istanbul', N'Yazılımcı', N'+90 5152102001', N'22071', N'16801', N'TUR', N'Lutfullah.eyer@arkas.com', CAST(N'2025-03-03T14:05:44.0580456+00:00' AS DateTimeOffset), CAST(N'2025-03-04T09:41:42.8500000+00:00' AS DateTimeOffset), N'Completed', N'I', N'undefined', N'22077-16800-2025-03-03-I', N'undefined')
INSERT [dbo].[ADUser] ([Id], [Name], [SecondName], [NameTercih], [SurName], [SecondSurName], [SurNameTercih], [City], [Office], [Company], [Department], [State], [Title], [MobilePhone], [EmployeeNumber], [ManagerEmployeeNumber], [Country], [Manager], [CreateTime], [UpdateTime], [Status], [ActionType], [DisplayName], [ReferenceGuid], [TermDate]) VALUES (1254, N'Muhammed Enes', N'undefined', N'muhammed', N'CEYLAN', N'undefined', N'ceylan', N'Istanbul', N'Istanbul - Kumport', N'A Nakliyat A.S.', N'Vessel Control', N'Arkas Denizcilik / Istanbul', N'DocSampler', N'+90 5323972377', N'22896', N'1319', N'TR', N'Agundag@arkas.com', CAST(N'2025-07-31T08:24:15.1930468+00:00' AS DateTimeOffset), CAST(N'2025-07-31T11:53:44.1000000+00:00' AS DateTimeOffset), N'Completed', N'I', N'undefined', N'22896-1319-2025-07-31-I', N'undefined')
INSERT [dbo].[ADUser] ([Id], [Name], [SecondName], [NameTercih], [SurName], [SecondSurName], [SurNameTercih], [City], [Office], [Company], [Department], [State], [Title], [MobilePhone], [EmployeeNumber], [ManagerEmployeeNumber], [Country], [Manager], [CreateTime], [UpdateTime], [Status], [ActionType], [DisplayName], [ReferenceGuid], [TermDate]) VALUES (1255, N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'Istanbul', N'Izmir-Mistral Bina', N'undefined', N'Ik Sis', N'Mc Holding / Izmir', N'Q/A Pozisyon', N'undefined', N'99999999999', N'6805', N'TR', N'Ozgur Demirtas', CAST(N'2025-08-06T11:56:27.8571038+00:00' AS DateTimeOffset), CAST(N'2025-12-10T10:28:33.5400000+00:00' AS DateTimeOffset), N'Completed', N'M', N'undefined', N'99999-18552-2025-08-06-D', N'07-08-2025')
INSERT [dbo].[ADUser] ([Id], [Name], [SecondName], [NameTercih], [SurName], [SecondSurName], [SurNameTercih], [City], [Office], [Company], [Department], [State], [Title], [MobilePhone], [EmployeeNumber], [ManagerEmployeeNumber], [Country], [Manager], [CreateTime], [UpdateTime], [Status], [ActionType], [DisplayName], [ReferenceGuid], [TermDate]) VALUES (1256, N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'Izmir-Mistral Bina', N'undefined', N'Ik Sistem Gelistirme', N'Arkas Holding / Izmir', N'undefined', N'undefined', N'17912', N'undefined', N'TR', N'Serkan Veli', CAST(N'2025-08-06T12:06:27.2484035+00:00' AS DateTimeOffset), CAST(N'2025-08-06T15:08:25.3266667+00:00' AS DateTimeOffset), N'Completed', N'D', N'undefined', N'17913-16990-2025-08-06-D', N'15-08-2025')
INSERT [dbo].[ADUser] ([Id], [Name], [SecondName], [NameTercih], [SurName], [SecondSurName], [SurNameTercih], [City], [Office], [Company], [Department], [State], [Title], [MobilePhone], [EmployeeNumber], [ManagerEmployeeNumber], [Country], [Manager], [CreateTime], [UpdateTime], [Status], [ActionType], [DisplayName], [ReferenceGuid], [TermDate]) VALUES (1831, N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'23676', N'6571', N'TR', N'Kenan Güler', CAST(N'2026-06-27T14:00:05.7825710+00:00' AS DateTimeOffset), NULL, N'New', N'D', N'undefined', N'23676-6578-2026-06-27-D', N'26-06-2026')
INSERT [dbo].[ADUser] ([Id], [Name], [SecondName], [NameTercih], [SurName], [SecondSurName], [SurNameTercih], [City], [Office], [Company], [Department], [State], [Title], [MobilePhone], [EmployeeNumber], [ManagerEmployeeNumber], [Country], [Manager], [CreateTime], [UpdateTime], [Status], [ActionType], [DisplayName], [ReferenceGuid], [TermDate]) VALUES (1832, N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'22453', N'22002', N'TR', N'Ersen Bas', CAST(N'2026-06-27T14:00:06.2757510+00:00' AS DateTimeOffset), NULL, N'New', N'D', N'undefined', N'22453-22004-2026-06-27-D', N'26-06-2026')
INSERT [dbo].[ADUser] ([Id], [Name], [SecondName], [NameTercih], [SurName], [SecondSurName], [SurNameTercih], [City], [Office], [Company], [Department], [State], [Title], [MobilePhone], [EmployeeNumber], [ManagerEmployeeNumber], [Country], [Manager], [CreateTime], [UpdateTime], [Status], [ActionType], [DisplayName], [ReferenceGuid], [TermDate]) VALUES (1833, N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'undefined', N'24017', N'18563', N'TR', N'Aykut Uzun', CAST(N'2026-06-27T14:00:08.5471848+00:00' AS DateTimeOffset), NULL, N'New', N'D', N'undefined', N'24017-18560-2026-06-27-D', N'26-06-2026')
SET IDENTITY_INSERT [dbo].[ADUser] OFF
GO
