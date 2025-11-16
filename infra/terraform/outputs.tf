output "alb_dns" {
  description = "ALB DNS"
  value       = aws_lb.alb.dns_name
}
