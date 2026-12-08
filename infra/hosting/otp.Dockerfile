FROM eclipse-temurin:25-jre@sha256:9d77fb5aea608a432ba5d27f56955e785b8f7f2f646672f702d1c662d4de556c
WORKDIR /var/opentripplanner
COPY infra/hosting/runtime/otp.jar /opt/otp.jar
USER 1000:1000
ENTRYPOINT ["java", "-Xmx6g", "-jar", "/opt/otp.jar", "--load", "--serve", "/var/opentripplanner"]
