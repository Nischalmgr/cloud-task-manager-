variable "aws_region" {
  description = "AWS region for the EC2 deployment"
  type        = string
  default     = "us-east-1"
}

variable "instance_type" {
  description = "EC2 instance size (keep small for Learner Lab budget)"
  type        = string
  default     = "t3.micro"
}
