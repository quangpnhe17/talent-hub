FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY src/TalentHub.API/TalentHub.API.csproj src/TalentHub.API/
RUN dotnet restore src/TalentHub.API/TalentHub.API.csproj
COPY src/ src/
RUN dotnet publish src/TalentHub.API/TalentHub.API.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*
COPY --from=build /app/publish .
RUN mkdir -p /data/evidences
EXPOSE 8080
ENTRYPOINT ["dotnet", "TalentHub.API.dll"]
