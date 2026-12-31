## Structure

- `backend/` — Express server serving the built React frontend and `/api/message`
- `frontend/` — React + TypeScript app built with Vite

## Steps for Running

1. Create `.env` and set `AZURE_APP_CONFIG_CONNECTION_STRING` (e.g. from `terraform output -raw app_configuration_connection_string`) and `AZURE_APP_CONFIG_LABEL` (e.g. `dev`).
2. Run `docker compose up --build` (or `docker compose up` if already built)
3. Open `http://localhost:3000` in your browser

### Local Development (without Docker)

If you want Vite/Node hot reload without Docker:

1. Run `npm install` to install all workspace dependencies
2. Export `AZURE_APP_CONFIG_CONNECTION_STRING` and `AZURE_APP_CONFIG_LABEL` in your shell (or `loadAppConfig` will fall back to local defaults)
3. Run `npm run dev:backend` and `npm run dev:frontend` (proxies `/api` requests to `http://localhost:3000`)

## Terraform and Azure App Configuration

This backend uses Terraform to provision config settings and flags from Azure App Configuration. Specifically three config values:

1. APP_BANNER: A string of text rendered on screen - indicates which environment is currently being viewed      
2. APP_ENV: A string indicating the current deployed environment (dev or prod)
3. SHOW_DEBUG_INFO: A boolean indicating whether to show debug info on screen

On applying the Terraform deployment these values are fetched from the currently deployed environment's .tfvars file. These variables are then passed in when we provision the App Configuration config values.

Terraform also provides a useful service in the form of getting us our connection string from the deployed App Configuration. After deploying the Terraform environment you can grab this exposed string through `terraform output -raw app_configuration_connection_string`.

The Terraform state manages the following:

- A Resource Group specific to the currently deployed environment
- An Azure App Configuration specific to the currently deployed environment
- Three config values within said App Configuration

The idea behind this Terraform implementation was to see how I can deploy different environments (e.g. dev, prod) and see how Terraform can dynamically update what's served.

### Azure App Configuration Client

The frontend has a limited interaction with Terraform. On page load it sends an api request to the backend to fetch the config values, which are then consumed independent of any Terraform business.

The backend's interaction with our provisioned Terraform infrastructure in index.ts, where it calls `loadAppConfig`, whose return value is what we serve up to the frontend on the aforementioned api call.

`loadAppConfig` firstly reads `process.env` (which Docker Compose populates from `.env`) for `APP_ENV`, `APP_BANNER`, and `SHOW_DEBUG_INFO`. However the only environment variable we really need is `AZURE_APP_CONFIG_CONNECTION_STRING`. The other variables just act as a placeholder in case our Azure App Config client is not configured. 

If `AZURE_APP_CONFIG_CONNECTION_STRING` is set, those values are overwritten by the settings fetched from Azure App Configuration when the app starts. We then respond back to the frontend with these values fetched from Azure.

### Using Environment Files

Run command: 'terraform <COMMAND> -var-file="<ENV>.tfvars"'

Where for <ENV> you can use:
- environments/dev.tfvars
- environments/prod.tfvars

e.g. terraform apply -var-file="environments/dev.tfvars"

