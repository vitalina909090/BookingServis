# Build context: backend/ (the API references Application, Domain and Infrastructure)

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Restore first so the layer is cached while only .csproj files change
COPY BookingServis.slnx ./
COPY BookingServis.Api/*.csproj BookingServis.Api/
COPY BookingServis.Application/*.csproj BookingServis.Application/
COPY BookingServis.Domain/*.csproj BookingServis.Domain/
COPY BookingServis.Infrastructure/*.csproj BookingServis.Infrastructure/
RUN dotnet restore BookingServis.Api/BookingServis.Api.csproj

COPY . .
RUN dotnet publish BookingServis.Api/BookingServis.Api.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .

# The ASP.NET Core images listen on 8080 by default; this makes it explicit
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "BookingServis.Api.dll"]
