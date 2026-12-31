output "instance_id" {
  description = "EC2 Instance ID"
  value       = aws_instance.task_app_server.id
}

output "public_ip" {
  description = "Public IP address of the EC2 server"
  value       = aws_instance.task_app_server.public_ip
}

output "app_url" {
  description = "URL to access the Task Manager once deployed"
  value       = "http://${aws_instance.task_app_server.public_ip}:8000"
}
