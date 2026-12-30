FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY AiMovieFinder.Api/AiMovieFinder.Api.csproj AiMovieFinder.Api/
RUN dotnet restore AiMovieFinder.Api/AiMovieFinder.Api.csproj
COPY AiMovieFinder.Api/ AiMovieFinder.Api/
RUN dotnet publish AiMovieFinder.Api/AiMovieFinder.Api.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
# Render sends traffic to port 10000 by default
ENV ASPNETCORE_HTTP_PORTS=10000
EXPOSE 10000
USER $APP_UID
ENTRYPOINT ["dotnet", "AiMovieFinder.Api.dll"]
