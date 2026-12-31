### main.tf
# this is where Terraform configures what version to use, create Azure resources, reads existing data and writes settings to Azure app config
# 'terraform apply -var-file=environments/dev.tfvars'

# Configure the Azure provider and pins Terraform version
terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }
  }

  required_version = ">= 1.1.0"
}

provider "azurerm" {
  features {}
}

# Creates a new Azure Resource Group
# Resource Group named per environment (e.g. devops_woc_tf_dev)
resource "azurerm_resource_group" "rg" {
  name     = "devops_woc_tf_${var.environment}"
  location = var.location

  tags = {
    environment = var.environment
  }
}

# Creates a free tier Azure App Configuration store
resource "azurerm_app_configuration" "config" {
  name                = "${var.app_name_prefix}-cfg-${var.environment}"
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  sku                 = "free"
}

# Store each app setting as a key-value pair in Azure App Configuration
resource "azurerm_app_configuration_key" "app_env" {
  configuration_store_id = azurerm_app_configuration.config.id
  key                    = "APP_ENV"
  label                  = var.environment
  value                  = var.environment
}

resource "azurerm_app_configuration_key" "app_banner" {
  configuration_store_id = azurerm_app_configuration.config.id
  key                    = "APP_BANNER"
  label                  = var.environment
  value                  = var.app_banner
}

resource "azurerm_app_configuration_key" "show_debug_info" {
  configuration_store_id = azurerm_app_configuration.config.id
  key                    = "SHOW_DEBUG_INFO"
  label                  = var.environment
  value                  = tostring(var.show_debug_info)
}

# Creates an Azure Container Registry for storing the app's Docker images
resource "azurerm_container_registry" "acr" {
  name                = replace("${var.app_name_prefix}acr${var.environment}", "-", "")
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  sku                 = var.acr_sku
  admin_enabled       = false

  tags = {
    environment = var.environment
  }
}