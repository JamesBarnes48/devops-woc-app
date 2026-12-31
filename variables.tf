### Terraform variables.tf
# define the environment variables used throughout terraform here
# this file is a sort of javascript 'interface'; the .tfvars file provided when you run 'terraform apply' or 'terraform plan' are the values used to override this
# these variables are references via 'var.*'

variable "environment" {
  description = "Deployment environment (e.g. dev or prod)"
  type        = string
  default     = "dev"
}

variable "location" {
  description = "Azure region for resources"
  type        = string
  default     = "uksouth"
}

variable "app_name_prefix" {
  description = "Globally unique prefix for Azure App Service names"
  type        = string
  default     = "devops-woc-app"
}

variable "app_banner" {
  description = "Banner message displayed in the React UI (passed as APP_BANNER)"
  type        = string
  default     = "No app banner found"
}

variable "show_debug_info" {
  description = "Whether the UI shows debug info (passed as SHOW_DEBUG_INFO)"
  type        = bool
  default     = true
}

variable "acr_sku" {
  description = "SKU for the Azure Container Registry (Basic, Standard, or Premium)"
  type        = string
  default     = "Basic"
}
