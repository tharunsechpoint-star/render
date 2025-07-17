pipeline {
    agent any


    environment {
      
        TAG_FILE = '/var/jenkins_home/last_run.txt'
        GIT_SSL_NO_VERIFY = 'true'
    }
    options {
        office365ConnectorWebhooks([
            [name: "Office 365", 
             url: "", 
             notifyBackToNormal: true, 
             notifyFailure: true, 
             notifyRepeatedFailure: true, 
             notifySuccess: true, 
             notifyAborted: true]
        ])
    }
    

    stages {
        stage('Checkout') {
            steps {
                script {
                    sh 'git config --global http.sslVerify false'
                }
                checkout scm  // Uses Git SCM plugin
            }
        }
        stage('Pre Run Team Notification'){
            steps{
                script {
                office365ConnectorSend webhookUrl: "",
                status: 'SCRIPT RUN STARTED',
                message: "Running script in 6.87"
            }
            } 
        }
        
        stage('Script Run') {
            steps {
                script {
                    // Define the remote server configuration
                    def remote = [:]
                    remote.name = 'OCTEONTX'
                    remote.host = '192.168.6.87'
                    remote.user = 'jenkin'
                    remote.password = 'jenkin'
                    remote.allowAnyHosts = true

                    // Run SSH command on the remote server
                    sshCommand remote: remote, command: """
                        cd /home/jenkin/aig/
                        sh ui.sh
                        
                    """

                     
                   
                }
            }
        }

        
        
    }
    post {
        success {
            script {
            office365ConnectorSend webhookUrl: "",
                status: 'SCRIPT RUN COMPLETED',
                message: "Script run is successful"

                
            }
        }

        failure {
            script {
            office365ConnectorSend webhookUrl: "",
                status: 'SCRIPT RUN DID NOT COMPLETE',
                message: "Script run has failed"
               
            }
        }
    }   

}


