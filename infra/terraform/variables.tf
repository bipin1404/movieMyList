variable "aws_region" {
  type    = string
  default = "ap-south-1"
}

variable "env" {
  type    = string
  default = "dev"
}

variable "vpc_cidr" {
  type    = string
  default = "10.0.0.0/16"
}

variable "public_subnet_cidrs" {
  type    = list(string)
  default = ["10.0.1.0/24", "10.0.2.0/24"]
}

variable "private_subnet_cidrs" {
  type    = list(string)
  default = ["10.0.11.0/24", "10.0.12.0/24"]
}

variable "image_tag" {
  description = "Docker image tag (ECR)"
  type        = string
  default     = "latest"
}

variable "aws_account_id" {
  type = string
  default = ""
}

variable "mongo_uri" {
  description = "MongoDB connection string (Atlas or DocumentDB)"
  type        = string
  default     = ""
}

variable "redis_node_type" {
  type    = string
  default = "cache.t4.micro"
}
